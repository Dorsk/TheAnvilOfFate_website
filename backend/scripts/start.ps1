<#
.SYNOPSIS
    Lance le service sur http://localhost:8080 (Ctrl+C pour arrêter).
.DESCRIPTION
    Demande le mot de passe de l'utilisateur « anvil », sauf si ANVIL_DB_PASSWORD est déjà défini.
#>
$ErrorActionPreference = "Stop"
$Backend = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$Asked = -not $env:ANVIL_DB_PASSWORD
if ($Asked) {
    $Secure = Read-Host "Mot de passe de l'utilisateur anvil" -AsSecureString
    $env:ANVIL_DB_PASSWORD = [Net.NetworkCredential]::new("", $Secure).Password
}
# Clé d'administration (suspects.ps1) : créée une fois, hors du dépôt.
if (-not $env:ANVIL_ADMIN_TOKEN) {
    $File = Join-Path $env:LOCALAPPDATA "AnvilLeaderboard\admin-token.txt"
    if (-not (Test-Path $File)) {
        New-Item -ItemType Directory -Force (Split-Path $File) | Out-Null
        [IO.File]::WriteAllText($File, [Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(32)))
    }
    $env:ANVIL_ADMIN_TOKEN = (Get-Content $File -Raw).Trim()
}
try {
    & mvn -q -f "$Backend\pom.xml" spring-boot:run
} finally {
    if ($Asked) { Remove-Item Env:ANVIL_DB_PASSWORD -ErrorAction SilentlyContinue }
}
