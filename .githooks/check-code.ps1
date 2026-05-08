$ErrorActionPreference = "SilentlyContinue"

$Mode = "staged"
if ($args.Count -gt 0 -and $args[0] -eq "all") {
    $Mode = "all"
}

$projectRoot = Split-Path -Parent $PSScriptRoot
$script:errors = @()
$script:warnings = @()

function Get-FileContent {
    param($filePath, $useStaged)
    
    if ($useStaged) {
        $gitContent = git show ":$filePath" 2>$null
        if ($LASTEXITCODE -ne 0 -or $null -eq $gitContent) {
            return $null
        }
        return ($gitContent -join "`n")
    } else {
        $fullPath = Join-Path $projectRoot $filePath
        if (-not (Test-Path $fullPath)) { return $null }
        return (Get-Content $fullPath -Raw -ErrorAction SilentlyContinue)
    }
}

function Check-Content {
    param($content, $filePath)
    
    if ($null -eq $content) { return }
    
    if ($content -match 'console\s*\.\s*log\s*\(') {
        $script:errors += "[$filePath] Found debug statement: console.log"
    }
    
    if ($content -match 'console\s*\.\s*info\s*\(') {
        $script:errors += "[$filePath] Found debug statement: console.info"
    }
    
    if ($content -match '\bdebugger\b') {
        $script:errors += "[$filePath] Found debug statement: debugger"
    }
    
    if ($content -match '\balert\s*\(') {
        $script:errors += "[$filePath] Found debug statement: alert"
    }
    
    if ($content -match 'password\s*[=:]\s*[^\s"''\]]') {
        $script:errors += "[$filePath] Possible hardcoded password"
    }
    
    if ($content -match '(secret|api_key|api-key|apikey|token)\s*[=:]\s*[^\s"''\]]') {
        $script:errors += "[$filePath] Possible hardcoded sensitive info"
    }
    
    if ($content -match '(TODO|FIXME|HACK|XXX)\s*[:\(]') {
        $script:warnings += "[$filePath] Found TODO marker"
    }
}

function Check-FileSize {
    param($filePath, $useStaged)
    
    if ($useStaged) {
        $objInfo = git ls-files -s "$filePath" 2>$null
        if ($objInfo -match '^\d+\s+([a-f0-9]+)\s+') {
            $sha = $matches[1]
            $sizeStr = git cat-file -s $sha 2>$null
            if ($sizeStr -match '^\d+$') {
                $fileSizeMB = [int]$sizeStr / 1MB
                if ($fileSizeMB -gt 1) {
                    $script:errors += "[$filePath] File too large ($([math]::Round($fileSizeMB, 2)) MB), avoid committing large files"
                }
            }
        }
    } else {
        $fullPath = Join-Path $projectRoot $filePath
        if (Test-Path $fullPath) {
            $fileInfo = Get-Item $fullPath
            $fileSizeMB = $fileInfo.Length / 1MB
            if ($fileSizeMB -gt 1) {
                $script:errors += "[$filePath] File too large ($([math]::Round($fileSizeMB, 2)) MB), avoid committing large files"
            }
        }
    }
}

$useStaged = ($Mode -eq "staged")
$filesToCheck = @()

if ($useStaged) {
    Write-Host "Checking staged files..." -ForegroundColor Cyan
    $stagedFiles = git diff --cached --name-only --diff-filter=ACM 2>$null
    foreach ($file in $stagedFiles) {
        if ($file -match '\.(js|ts|jsx|tsx|vue|html|css|scss|json)$') {
            $filesToCheck += $file
        }
    }
} else {
    Write-Host "Checking all source files..." -ForegroundColor Cyan
    $sourceFiles = Get-ChildItem -Path $projectRoot -Recurse -Include "*.js","*.ts","*.tsx","*.vue","*.html","*.css","*.scss","*.json" | 
                   Where-Object { $_.FullName -notmatch 'node_modules' -and $_.FullName -notmatch 'dist' -and $_.FullName -notmatch '\.git' }
    foreach ($file in $sourceFiles) {
        $relativePath = $file.FullName.Substring($projectRoot.Length).TrimStart('\', '/')
        $filesToCheck += $relativePath
    }
}

foreach ($file in $filesToCheck) {
    $content = Get-FileContent -filePath $file -useStaged $useStaged
    if ($null -ne $content) {
        Check-Content -content $content -filePath $file
    }
    Check-FileSize -filePath $file -useStaged $useStaged
}

if ($script:warnings.Count -gt 0) {
    Write-Host ""
    Write-Host "Warnings:" -ForegroundColor Yellow
    foreach ($w in $script:warnings) {
        Write-Host "  - $w" -ForegroundColor Yellow
    }
}

if ($script:errors.Count -gt 0) {
    Write-Host ""
    Write-Host "Errors:" -ForegroundColor Red
    foreach ($e in $script:errors) {
        Write-Host "  - $e" -ForegroundColor Red
    }
    Write-Host ""
    Write-Host "See CODE_CHECK_GUIDE.md for how to fix these issues." -ForegroundColor Gray
    exit 1
}

Write-Host "All checks passed." -ForegroundColor Green
exit 0
