<#
.SYNOPSIS
    Lance tout en local : base, service (port 8080) et site (port 4200), puis ouvre le Hall of Fame.
.DESCRIPTION
    Demande le mot de passe de l'utilisateur PostgreSQL « anvil » (à inventer la première fois). Si la base n'existe pas
    ou refuse ce mot de passe, propose de la créer avec le mot de passe de l'administrateur PostgreSQL (postgres).
    Aucun mot de passe n'est écrit sur le disque. Ctrl+C arrête le service et le site.
#>
param([string]$PgBin = "C:\Program Files\PostgreSQL\19\bin", [int]$Port = 5432, [switch]$NoBrowser)

$ErrorActionPreference = "Stop"
$Backend = Join-Path $PSScriptRoot "backend"
$Frontend = Join-Path $PSScriptRoot "frontend"
foreach ($Used in 8080, 4200) {
    if (Get-NetTCPConnection -State Listen -LocalPort $Used -ErrorAction SilentlyContinue) { throw "Le port $Used est déjà pris. Fermez le programme qui l'utilise." }
}
$Asked = -not $env:ANVIL_DB_PASSWORD
if ($Asked) {
    $Secure = Read-Host "Mot de passe de l'utilisateur anvil (à inventer la première fois)" -AsSecureString
    $env:ANVIL_DB_PASSWORD = [Net.NetworkCredential]::new("", $Secure).Password
    if (-not $env:ANVIL_DB_PASSWORD) { throw "Mot de passe vide." }
}
$Admin = $env:PGPASSWORD
$Site = $null
try {
    $env:PGPASSWORD = $env:ANVIL_DB_PASSWORD
    & "$PgBin\psql.exe" -w -h localhost -p $Port -U anvil -d anvil_leaderboard -Atqc "select 1" 2>&1 | Out-Null
    $Ready = $LASTEXITCODE -eq 0
    $env:PGPASSWORD = $Admin
    if (-not $Ready) {
        Write-Host "Base absente ou mot de passe différent : création, ou changement du mot de passe de anvil." -ForegroundColor Yellow
        & "$Backend\scripts\create-db.ps1" -PgBin $PgBin -Port $Port
    }
    $env:ANVIL_DB_URL = "jdbc:postgresql://localhost:$Port/anvil_leaderboard"
    if (-not (Test-Path "$Frontend\node_modules")) { & npm --prefix $Frontend ci }
    $Site = Start-Process node -ArgumentList "node_modules/@angular/cli/bin/ng.js serve --port 4200" -WorkingDirectory $Frontend -NoNewWindow -PassThru
    if (-not $NoBrowser) {
        Start-Job { foreach ($Try in 1..60) { try { Invoke-WebRequest "http://localhost:4200" -TimeoutSec 2 | Out-Null; Start-Process "http://localhost:4200/fr/leaderboard"; break } catch { Start-Sleep 1 } } } | Out-Null
    }
    & "$Backend\scripts\start.ps1"
} finally {
    if ($Site -and -not $Site.HasExited) { Stop-Process -Id $Site.Id -Force -Confirm:$false }
    Remove-Item Env:ANVIL_DB_URL -ErrorAction SilentlyContinue
    if ($Asked) { Remove-Item Env:ANVIL_DB_PASSWORD -ErrorAction SilentlyContinue }
    $env:PGPASSWORD = $Admin
}
