<#
.SYNOPSIS
    Teste le service sur une base PostgreSQL jetable.
.DESCRIPTION
    Crée une base temporaire séparée (port 55432, accessible de ce PC seulement), lance les tests, puis l'efface.
    La vraie base et son mot de passe ne servent pas.
#>
param([string]$PgBin = "C:\Program Files\PostgreSQL\19\bin", [int]$Port = 55432)

$ErrorActionPreference = "Stop"
$Backend = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$Data = Join-Path ([IO.Path]::GetTempPath()) "anvil-pg-test-$PID"
if (-not (Test-Path "$PgBin\initdb.exe")) { throw "PostgreSQL introuvable. Passez -PgBin 'C:\...\bin'." }

& "$PgBin\initdb.exe" -D $Data -U anvil_test -A trust -E UTF8 --locale=C | Out-Null
if ($LASTEXITCODE -ne 0) { throw "initdb a échoué." }
$Code = 1
try {
    # Sortie vers un fichier : sinon le serveur garde la console ouverte.
    $Start = Start-Process "$PgBin\pg_ctl.exe" -ArgumentList "start -w -D `"$Data`" -l `"$Data\log.txt`" -o `"-p $Port -c listen_addresses=127.0.0.1`"" -NoNewWindow -PassThru
    $Start.WaitForExit()
    if ($Start.ExitCode -ne 0) { Get-Content "$Data\log.txt"; throw "La base de test n'a pas démarré." }
    & "$PgBin\createdb.exe" -h 127.0.0.1 -p $Port -U anvil_test anvil_test
    if ($LASTEXITCODE -ne 0) { throw "createdb a échoué." }
    $env:ANVIL_DB_URL = "jdbc:postgresql://127.0.0.1:$Port/anvil_test"
    $env:ANVIL_DB_USER = "anvil_test"
    $env:ANVIL_DB_PASSWORD = ""
    & mvn -B -q -f "$Backend\pom.xml" verify
    $Code = $LASTEXITCODE
} finally {
    Remove-Item Env:ANVIL_DB_URL, Env:ANVIL_DB_USER, Env:ANVIL_DB_PASSWORD -ErrorAction SilentlyContinue
    & "$PgBin\pg_ctl.exe" stop -m fast -D $Data | Out-Null
    Remove-Item $Data -Recurse -Force -Confirm:$false
}
if ($Code -eq 0) { Write-Host "Tests du service : tout passe." -ForegroundColor Green } else { Write-Host "Tests du service : échec." -ForegroundColor Red }
exit $Code
