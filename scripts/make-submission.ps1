# Build the submission archive.
#
#   .\scripts\make-submission.ps1
#
# Produces SafeMed-submission.zip in the repository's parent directory.
#
# It is built from `git archive`, not from the working directory, so it
# contains exactly what is committed: no .env, no node_modules, no .venv, no
# database volume, nothing untracked or half-finished. That matters more than
# convenience - .env holds a real API key, and a zip assembled by copying the
# folder would carry it straight into a submission.
#
# The generated PDFs are then added back deliberately. docs/*.pdf is
# git-ignored on purpose (the Markdown is the source of truth and committing
# both lets them drift), which means a plain `git archive` contains the
# report's source but not the report. That is the one thing a marker is
# certain to open.

[CmdletBinding()]
param(
    [switch]$SkipChecks
)

$ErrorActionPreference = "Continue"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$name    = "SafeMed-submission"
$out     = Join-Path (Split-Path -Parent $root) "$name.zip"
$staging = Join-Path $env:TEMP "$name-$(Get-Random)"

function Step { param($n, $t) Write-Host "`n[$n] $t" -ForegroundColor Cyan }
function Ok   { param($t)    Write-Host "    $t" -ForegroundColor Green }
function Warn { param($t)    Write-Host "    $t" -ForegroundColor Yellow }

Write-Host "SafeMed submission package" -ForegroundColor White
Write-Host ("=" * 60)

# ---- 1. Is the tree committed? -------------------------------------------
# git archive reads HEAD, so anything uncommitted is silently left out. A
# submission missing your last hour of work is worse than one built late.
Step 1 "Checking the working tree"
$dirty = git status --porcelain
if ($dirty) {
    Warn "You have uncommitted changes. They will NOT be in the archive:"
    $dirty -split "`n" | Select-Object -First 10 | ForEach-Object { Write-Host "      $_" }
    if (-not $SkipChecks) {
        Write-Host "    Commit them first, or re-run with -SkipChecks." -ForegroundColor Red
        exit 1
    }
} else {
    Ok "Clean - the archive will match your last commit"
}

$branch = (git rev-parse --abbrev-ref HEAD).Trim()
$commit = (git rev-parse --short HEAD).Trim()
Ok "Branch $branch at $commit"

# ---- 2. Are the PDFs current? --------------------------------------------
# They are generated. If a .md is newer than its .pdf, the document in the
# submission is not the document in the repository.
Step 2 "Checking the generated documents"
$docs = @("FINAL_REPORT", "REQUIREMENTS", "DESIGN", "EVALUATION")
$stale = @()
$missing = @()
foreach ($d in $docs) {
    $md  = Join-Path $root "docs\$d.md"
    $pdf = Join-Path $root "docs\$d.pdf"
    if (-not (Test-Path $pdf)) { $missing += $d; continue }
    if ((Get-Item $md).LastWriteTime -gt (Get-Item $pdf).LastWriteTime) { $stale += $d }
}

if ($missing.Count -gt 0 -or $stale.Count -gt 0) {
    if ($missing.Count -gt 0) { Warn "Missing PDFs: $($missing -join ', ')" }
    if ($stale.Count   -gt 0) { Warn "Out of date:  $($stale -join ', ')" }
    Write-Host "    Rebuild them, then run this again:" -ForegroundColor Red
    Write-Host '      foreach ($d in "FINAL_REPORT","REQUIREMENTS","DESIGN","EVALUATION") { docker compose exec -T api python -m scripts.build_report $d }'
    if (-not $SkipChecks) { exit 1 }
} else {
    Ok "All four PDFs present and newer than their source"
}

# ---- 3. Stage the committed tree ------------------------------------------
Step 3 "Staging the committed files"
if (Test-Path $staging) { Remove-Item $staging -Recurse -Force }
New-Item -ItemType Directory -Path $staging -Force | Out-Null

$tmpZip = Join-Path $staging "_tracked.zip"
git archive --format=zip -o $tmpZip HEAD
if ($LASTEXITCODE -ne 0) { Write-Host "    git archive failed" -ForegroundColor Red; exit 1 }

$content = Join-Path $staging "SafeMed"
Expand-Archive -Path $tmpZip -DestinationPath $content -Force
Remove-Item $tmpZip
Ok "$((Get-ChildItem $content -Recurse -File).Count) committed files"

# ---- 4. Add the generated documents ---------------------------------------
Step 4 "Adding the generated documents"
Copy-Item (Join-Path $root "docs\*.pdf") (Join-Path $content "docs") -Force
Ok "$((Get-ChildItem (Join-Path $content 'docs') -Filter *.pdf).Count) PDFs"

# ---- 5. Refuse to ship a secret -------------------------------------------
# Belt and braces. git archive cannot include .env because it is not tracked,
# but this is the one mistake worth checking for twice.
Step 5 "Checking for secrets"
$leaked = Get-ChildItem $content -Recurse -Force -Include ".env", "*.pem", "*.key" -ErrorAction SilentlyContinue
if ($leaked) {
    Write-Host "    STOPPING: the archive would contain:" -ForegroundColor Red
    $leaked | ForEach-Object { Write-Host "      $($_.FullName.Replace($content, ''))" -ForegroundColor Red }
    Remove-Item $staging -Recurse -Force
    exit 1
}
# Assembled rather than written out, so this file does not match its own
# check - which is exactly what happened the first time it ran.
$keyPattern = "sk-" + "ant-"
$keyHits = Select-String -Path (Join-Path $content "**\*") -Pattern $keyPattern -List -ErrorAction SilentlyContinue
if ($keyHits) {
    Write-Host "    STOPPING: an API key appears in:" -ForegroundColor Red
    $keyHits | ForEach-Object { Write-Host "      $($_.Path.Replace($content, ''))" -ForegroundColor Red }
    Remove-Item $staging -Recurse -Force
    exit 1
}
Ok "No .env, no keys, no certificates"

# ---- 6. Zip ---------------------------------------------------------------
Step 6 "Writing the archive"
if (Test-Path $out) { Remove-Item $out -Force }
Compress-Archive -Path (Join-Path $content "*") -DestinationPath $out -CompressionLevel Optimal
Remove-Item $staging -Recurse -Force

$size = [math]::Round((Get-Item $out).Length / 1MB, 1)
Write-Host ("=" * 60)
Write-Host "Done." -ForegroundColor Green
Write-Host ""
Write-Host "  $out"
Write-Host "  $size MB, built from $branch at $commit"
Write-Host ""
Write-Host "Open it once and check docs\ holds the four PDFs and the .pptx."
