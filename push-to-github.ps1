param(
    [string]$Message = "Update SkilScop-PulseAI project"
)

# 1. Check that Git is installed
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Host "Error: Git is not installed. Download it from https://git-scm.com/" -ForegroundColor Red
    exit 1
}

# 2. Initialize Git repo on 'main' if not initialized yet
if (-not (Test-Path ".git")) {
    Write-Host "Initializing Git repository..." -ForegroundColor Cyan
    git init -b main
}

# 3. Ensure Git user identity is configured
$gitName = git config user.name
$gitEmail = git config user.email
if (-not $gitName -or -not $gitEmail) {
    $nameInput = Read-Host "Enter your GitHub Name (one-time setup)"
    $emailInput = Read-Host "Enter your GitHub Email (one-time setup)"
    git config user.name "$nameInput"
    git config user.email "$emailInput"
}

# 4. Link your GitHub repository if 'origin' is not set
$remoteUrl = git remote get-url origin 2>$null
if (-not $remoteUrl) {
    $repoInput = Read-Host "Paste your GitHub Repository URL (e.g. https://github.com/yourname/skilscop-pulseai.git)"
    git remote add origin "$repoInput"
}

# 5. Stage, check status, commit, and push in one flow
git add .
git status --short

$changes = git status --porcelain
if (-not $changes) {
    Write-Host "No new changes to commit. Pushing existing commits..." -ForegroundColor Yellow
} else {
    git commit -m "$Message"
}

Write-Host "Pushing to GitHub (origin main)..." -ForegroundColor Cyan
git push -u origin main

if ($LASTEXITCODE -eq 0) {
    Write-Host "Successfully pushed to GitHub!" -ForegroundColor Green
} else {
    Write-Host "Push failed. Check your repository URL or GitHub sign-in." -ForegroundColor Red
}