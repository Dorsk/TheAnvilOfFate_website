<#
.SYNOPSIS
    Crée la base locale du classement et son utilisateur. À lancer une fois.
.DESCRIPTION
    Demande le mot de passe à donner à l'utilisateur « anvil », puis celui de l'administrateur PostgreSQL (postgres).
    Rien n'est écrit sur le disque. Relancer le script change seulement le mot de passe de « anvil ».
#>
param([string]$PgBin = "C:\Program Files\PostgreSQL\19\bin", [string]$Admin = "postgres", [int]$Port = 5432)

$ErrorActionPreference = "Stop"
if (-not (Test-Path "$PgBin\psql.exe")) { throw "PostgreSQL introuvable. Passez -PgBin 'C:\...\bin'." }
if ($env:ANVIL_DB_PASSWORD) {
    $env:ANVIL_NEW_PASSWORD = $env:ANVIL_DB_PASSWORD
} else {
    $Secure = Read-Host "Nouveau mot de passe de l'utilisateur anvil" -AsSecureString
    $env:ANVIL_NEW_PASSWORD = [Net.NetworkCredential]::new("", $Secure).Password
}
if (-not $env:ANVIL_NEW_PASSWORD) { throw "Mot de passe vide." }
Write-Host "PostgreSQL demande maintenant le mot de passe de $Admin."
$Sql = @'
\getenv motdepasse ANVIL_NEW_PASSWORD
select 'create role anvil login' where not exists (select from pg_roles where rolname = 'anvil') \gexec
alter role anvil password :'motdepasse';
select 'create database anvil_leaderboard owner anvil encoding ''UTF8'' template template0' where not exists (select from pg_database where datname = 'anvil_leaderboard') \gexec
'@
$File = New-TemporaryFile
try {
    [IO.File]::WriteAllText($File, $Sql)
    & "$PgBin\psql.exe" -h localhost -p $Port -U $Admin -d postgres -v ON_ERROR_STOP=1 -q -f $File
    if ($LASTEXITCODE -ne 0) { throw "La création a échoué." }
    Write-Host "Base anvil_leaderboard prête." -ForegroundColor Green
} finally {
    Remove-Item $File
    Remove-Item Env:ANVIL_NEW_PASSWORD -ErrorAction SilentlyContinue
}
