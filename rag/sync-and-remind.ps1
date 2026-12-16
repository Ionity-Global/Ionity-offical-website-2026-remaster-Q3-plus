<#
.SYNOPSIS
  Ionity Global Compliance Library Sync, Change Detector & Sally Update Reminder
  Checks tracked AI/GDPR/POPIA/WIPO URLs for SHA-256 changes or >14-day staleness,
  refreshes local scraped snapshots, and sends an update reminder via Ionity Mailer Worker.
#>
param(
  [switch]$ForceNotify
)

$ErrorActionPreference = "Continue"
$LibRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$ManifestPath = Join-Path $LibRoot "sally-ml-feed-manifest.json"
$ScrapedDir = Join-Path $LibRoot "scraped"
New-Item -ItemType Directory -Force -Path $ScrapedDir | Out-Null

$manifest = Get-Content $ManifestPath -Raw -Encoding UTF8 | ConvertFrom-Json
$lastDate = [DateTimeOffset]::Parse($manifest.syncPolicy.lastIndexedIso)
$ageDays = ([DateTimeOffset]::Now - $lastDate).TotalDays
$changes = @()

foreach ($src in $manifest.trackedSources) {
  try {
    $resp = Invoke-WebRequest -Uri $src.url -UseBasicParsing -TimeoutSec 20 -Headers @{
      "User-Agent" = "IonitySallyComplianceSync/1.0 (+https://ionity.co.za/compliance-global)"
    }
    $bytes = [System.Text.Encoding]::UTF8.GetBytes($resp.Content)
    $sha = [System.BitConverter]::ToString(([System.Security.Cryptography.SHA256]::Create()).ComputeHash($bytes)).Replace("-","").ToLower()
    $hashFile = Join-Path $ScrapedDir "$($src.id).sha256"
    $prevSha = if (Test-Path $hashFile) { (Get-Content $hashFile -Raw).Trim() } else { "" }
    if ($prevSha -and $prevSha -ne $sha) {
      $changes += "$($src.name) ($($src.url)) content hash changed"
    }
    Set-Content -Path $hashFile -Value $sha -Encoding UTF8
    [System.IO.File]::WriteAllText((Join-Path $ScrapedDir "$($src.id).html"), $resp.Content, (New-Object System.Text.UTF8Encoding($false)))
  } catch {
    Write-Output "Skipped direct hash on $($src.id): $($_.Exception.Message)"
  }
}

if ($ForceNotify -or $changes.Count -gt 0 -or $ageDays -ge $manifest.syncPolicy.refreshCadenceDays) {
  $msg = if ($changes.Count -gt 0) {
    "Regulatory tracker changes detected for sally.ionity.co.za & ionity.co.za/compliance-global:`n- " + ($changes -join "`n- ")
  } else {
    "Scheduled 14-day Compliance Library review & ML feed refresh due for sally.ionity.co.za (https://ionity.co.za/compliance-global)."
  }
  $payload = @{
    name    = "Sally Compliance Watchdog"
    email   = "ai@ionity.today"
    topic   = "Compliance Library Update Reminder"
    message = $msg
    source  = "https://ionity.co.za/compliance-global"
  } | ConvertTo-Json
  try {
    Invoke-RestMethod -Uri $manifest.syncPolicy.reminderWebhook -Method Post -ContentType "application/json" -Body $payload | Out-Null
    Write-Output "Reminder dispatched to $($manifest.syncPolicy.reminderWebhook)"
  } catch {
    Write-Warning "Webhook notify failed: $($_.Exception.Message)"
  }
} else {
  Write-Output "Library up to date (Age: $([Math]::Round($ageDays, 1)) days, 0 hash diffs)."
}
