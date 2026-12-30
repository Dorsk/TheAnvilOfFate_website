<#
.SYNOPSIS
    Essai de charge en local : base jetable, service (port 8080), site (port 4200) et faux joueurs.
.DESCRIPTION
    La vraie base, son mot de passe et le PostgreSQL installé ne servent pas. Rien n'est accessible hors de ce PC.
    Tout est arrêté et effacé à la fin. -Garder laisse le site ouvert, avec les faux joueurs, jusqu'à la touche Entrée.
#>
param([string]$PgBin = "C:\Program Files\PostgreSQL\19\bin", [int]$Port = 55433, [switch]$Garder, [string]$Capture)

$ErrorActionPreference = "Stop"
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$Backend = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$Frontend = (Resolve-Path (Join-Path $Backend "..\frontend")).Path
$Work = Join-Path ([IO.Path]::GetTempPath()) "anvil-stress-$PID"
$Data = Join-Path $Work "base"
foreach ($Used in 8080, 8082, 4200, $Port) {
    if (Get-NetTCPConnection -State Listen -LocalPort $Used -ErrorAction SilentlyContinue) { throw "Le port $Used est déjà pris. Fermez le programme qui l'utilise." }
}
function Wait-Url([string]$Url, [int]$Seconds) {
    foreach ($Try in 1..($Seconds * 2)) {
        try { Invoke-WebRequest $Url -TimeoutSec 5 | Out-Null; return } catch { Start-Sleep -Milliseconds 500 }
    }
    throw "Pas de réponse : $Url"
}
function Start-Leaderboard([int]$ServicePort, [hashtable]$Extra) {
    $Vars = @{ ANVIL_DB_URL = "jdbc:postgresql://127.0.0.1:$Port/anvil_stress"; ANVIL_DB_USER = "anvil_stress"; ANVIL_DB_PASSWORD = ""; ANVIL_PORT = "$ServicePort" } + $Extra
    Start-Process java -ArgumentList "-jar", "`"$Work\service.jar`"" -Environment $Vars -NoNewWindow -PassThru `
        -RedirectStandardOutput "$Work\service-$ServicePort.log" -RedirectStandardError "$Work\service-$ServicePort.err"
}

New-Item -ItemType Directory $Work | Out-Null
$Processes = @()
$Code = 1
try {
    & mvn -B -q -f "$Backend\pom.xml" package -DskipTests
    if ($LASTEXITCODE -ne 0) { throw "La fabrication du service a échoué." }
    Copy-Item "$Backend\target\leaderboard-0.1.0.jar" "$Work\service.jar"
    & "$PgBin\initdb.exe" -D $Data -U anvil_stress -A trust -E UTF8 --locale=C | Out-Null
    if ($LASTEXITCODE -ne 0) { throw "initdb a échoué." }
    $Start = Start-Process "$PgBin\pg_ctl.exe" -ArgumentList "start -w -D `"$Data`" -l `"$Work\base.log`" -o `"-p $Port -c listen_addresses=127.0.0.1`"" -NoNewWindow -PassThru
    $Start.WaitForExit()
    & "$PgBin\createdb.exe" -h 127.0.0.1 -p $Port -U anvil_stress anvil_stress
    if ($LASTEXITCODE -ne 0) { throw "La base jetable n'a pas démarré." }

    # Tous les faux joueurs ont la même adresse : limites levées ici, vérifiées à part sur le port 8082.
    $Main = Start-Leaderboard 8080 @{ ANVIL_READSPERMINUTE = "100000000"; ANVIL_WRITESPERMINUTE = "100000000"; ANVIL_REGISTRATIONSPERHOUR = "100000000" }
    $Processes += $Main
    $Processes += Start-Process node -ArgumentList "node_modules/@angular/cli/bin/ng.js serve --port 4200" -WorkingDirectory $Frontend -NoNewWindow -PassThru `
        -RedirectStandardOutput "$Work\site.log" -RedirectStandardError "$Work\site.err"
    Wait-Url "http://127.0.0.1:8080/v1/leaderboards?board=kills&period=day" 60
    $Processes += Start-Leaderboard 8082 @{}
    Wait-Url "http://127.0.0.1:8082/v1/leaderboards?board=gold&period=day" 60
    Wait-Url "http://localhost:4200" 90
    Write-Host "Base, service et site démarrés." -ForegroundColor Green

    & node "$PSScriptRoot\stress.mjs" "http://127.0.0.1:8080" "http://127.0.0.1:8082" | Tee-Object -Variable Lines
    $Code = $LASTEXITCODE
    $Expected = [int](($Lines -match '^PARTIES ')[0] -replace 'PARTIES ')
    $Stored = [int](& "$PgBin\psql.exe" -h 127.0.0.1 -p $Port -U anvil_stress -d anvil_stress -Atc "select count(*) from runs")
    if ($Stored -ne $Expected) { $Code = 1 }
    "Base : $Stored parties, $Expected attendues"
    $Main.Refresh()
    "Service : {0:N0} Mo de mémoire au plus, {1:N0} s de processeur" -f ($Main.PeakWorkingSet64 / 1MB), $Main.TotalProcessorTime.TotalSeconds
    & "$PgBin\psql.exe" -h 127.0.0.1 -p $Port -U anvil_stress -d anvil_stress -Atc "select 'Taille de la base : ' || pg_size_pretty(pg_database_size(current_database()))"
    $Errors = Select-String -Path "$Work\service-8080.log" -Pattern " ERROR " | Select-Object -First 5
    if ($Errors) { Write-Host "Erreurs du service :" -ForegroundColor Yellow; $Errors | ForEach-Object Line }
    if ($Capture) {
        $Edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
        Start-Process $Edge -ArgumentList "--headless=new --disable-gpu --user-data-dir=`"$Work\edge`" --window-size=1400,1500 --virtual-time-budget=15000 --screenshot=`"$Capture`" http://localhost:4200/fr/leaderboard" -Wait
    }
    if ($Garder) { Start-Process "http://localhost:4200/fr/leaderboard"; Read-Host "Site ouvert. Entrée pour tout arrêter et effacer" | Out-Null }
} finally {
    foreach ($Process in $Processes) { if (-not $Process.HasExited) { Stop-Process -Id $Process.Id -Force -Confirm:$false; $Process.WaitForExit() } }
    if (Test-Path "$Data\postmaster.pid") { & "$PgBin\pg_ctl.exe" stop -m fast -D $Data | Out-Null }
    Remove-Item $Work -Recurse -Force -Confirm:$false -ErrorAction SilentlyContinue
}
if ($Code -eq 0) { Write-Host "Essai de charge : tout passe." -ForegroundColor Green } else { Write-Host "Essai de charge : échec, voir plus haut." -ForegroundColor Red }
exit $Code
