$ErrorActionPreference = "SilentlyContinue"

$isCI = $env:CI -or $env:GITHUB_ACTIONS -or $env:GITLAB_CI -or $env:TRAVIS -or $env:CIRCLECI
if ($isCI) {
    exit 0
}

$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$gitDir = Join-Path $projectRoot ".git"

if (-not (Test-Path $gitDir)) {
    exit 0
}

$currentHooksPath = git config --local --get core.hooksPath 2>$null
if ($currentHooksPath -eq ".githooks") {
    exit 0
}

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Setting up Git hooks..." -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$hooksSource = Join-Path $projectRoot ".githooks"

if (-not (Test-Path $hooksSource)) {
    Write-Host "Warning: .githooks directory not found." -ForegroundColor Yellow
    exit 0
}

Write-Host "Configuring Git to use custom hooks directory..." -ForegroundColor Yellow

git config --local core.hooksPath .githooks

if ($LASTEXITCODE -ne 0) {
    Write-Host "Warning: Failed to configure Git hooks path." -ForegroundColor Yellow
    exit 0
}

$hooksSourceDir = Get-Item $hooksSource
$hooks = Get-ChildItem -Path $hooksSourceDir.FullName -File

Write-Host ""
Write-Host "Enabled hooks:" -ForegroundColor Green
foreach ($hook in $hooks) {
    Write-Host "  - $($hook.Name)" -ForegroundColor White
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  Git hooks configured successfully!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Pre-commit checks will run before each commit." -ForegroundColor White
Write-Host ""
