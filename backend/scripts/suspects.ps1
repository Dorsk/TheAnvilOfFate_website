<#
.SYNOPSIS
    Montre les joueurs aux scores suspects. Le service doit tourner (start.ps1 ou lancer-local.ps1).
.EXAMPLE
    .\scripts\suspects.ps1                  # la liste
    .\scripts\suspects.ps1 -Masquer <id>    # le retire du classement
    .\scripts\suspects.ps1 -Remontrer <id>  # annule
    .\scripts\suspects.ps1 -Valider <id>    # rien à signaler : ne revient que pour des faits nouveaux
#>
param([string]$Masquer, [string]$Remontrer, [string]$Valider, [string]$Url = "http://localhost:8080")

$ErrorActionPreference = "Stop"
$Token = $env:ANVIL_ADMIN_TOKEN
$File = Join-Path $env:LOCALAPPDATA "AnvilLeaderboard\admin-token.txt"
if (-not $Token -and (Test-Path $File)) { $Token = (Get-Content $File -Raw).Trim() }
if (-not $Token) { throw "Clé absente : lancez d'abord le service avec start.ps1 ou lancer-local.ps1." }
$Headers = @{ "X-Admin-Token" = $Token }
function Send-Command([string]$Path) { Invoke-RestMethod "$Url/admin/players/$Path" -Method Post -Headers $Headers | Out-Null; Write-Host "Fait." -ForegroundColor Green }

if ($Masquer) { Send-Command "$Masquer/hide" }
if ($Remontrer) { Send-Command "$Remontrer/hide?hidden=false" }
if ($Valider) { Send-Command "$Valider/review" }
if ($Masquer -or $Remontrer -or $Valider) { return }

$Players = @(Invoke-RestMethod "$Url/admin/suspects" -Headers $Headers | ForEach-Object { $_ })
if (-not $Players) { Write-Host "Aucun score suspect." -ForegroundColor Green; return }
foreach ($Player in $Players) {
    Write-Host ("{0}{1}" -f $Player.pseudo, $(if ($Player.hidden) { " (masqué)" })) -ForegroundColor Yellow
    Write-Host "  Pourquoi : $($Player.reasons)"
    Write-Host "  Totaux   : $($Player.runs) parties, $($Player.hours) h, planète $($Player.bestPlanet), $($Player.kills) ennemis, $($Player.gold) Or"
    Write-Host "  Id       : $($Player.id)"
}
