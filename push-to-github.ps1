param(
    [string]$Message = "Update SkilScop-PulseAI project"
)

$RepoUrl = "https://github.com/Rahc58/SkilScope-Pulse.git"

# 1. Check that Git is installed
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Host "Error: Git is not installed. Download it from https://git-scm.com/" -ForegroundColor Red
    exit 1
}

# 2. Initialize Git repo on 'main' if not initialized yet
if (-not (Test-Path ".git")) {
    Write-Host "Initializing Git repository..." -ForegroundColor Cyan
    git init -b main
} else {
    git branch -M main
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

# 4. Link or update 'origin' directly to Rahc58/SkilScope-Pulse
$remoteUrl = git remote get-url origin 2>$null
if (-not $remoteUrl) {
    Write-Host "Adding remote origin: $RepoUrl" -ForegroundColor Cyan
    git remote add origin $RepoUrl
} elseif ($remoteUrl -ne $RepoUrl) {
    Write-Host "Updating remote origin to: $RepoUrl" -ForegroundColor Cyan
    git remote set-url origin $RepoUrl
}

# 5. Stage, check status, commit, and push directly to GitHub
git add .
git status --short

$changes = git status --porcelain
if (-not $changes) {
    Write-Host "No new changes to commit. Pushing existing commits..." -ForegroundColor Yellow
} else {
    git commit -m "$Message"
}

Write-Host "Pushing to GitHub ($RepoUrl -> main)..." -ForegroundColor Cyan
git push -u origin main

if ($LASTEXITCODE -eq 0) {
    Write-Host "Successfully pushed to GitHub!" -ForegroundColor Green
} else {
    Write-Host "Push failed. Check your repository permissions or GitHub authentication." -ForegroundColor Red
}