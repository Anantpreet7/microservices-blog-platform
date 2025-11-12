# GitHub Push Script
# Run this AFTER installing Git

Write-Host "=== GitHub Push Script ===" -ForegroundColor Green
Write-Host ""

# Check if Git is installed
try {
    $gitVersion = git --version 2>&1
    Write-Host "[OK] Git is installed: $gitVersion" -ForegroundColor Green
} catch {
    Write-Host "[ERROR] Git is NOT installed!" -ForegroundColor Red
    Write-Host "Please install Git first: https://git-scm.com/download/win" -ForegroundColor Yellow
    Write-Host "Then restart PowerShell and run this script again." -ForegroundColor Yellow
    exit 1
}

# Navigate to project directory
$projectPath = "C:\Users\Anantpreet\Desktop\Final"
Set-Location $projectPath
Write-Host "[OK] Changed to project directory: $projectPath" -ForegroundColor Green

# Check if already a git repository
if (Test-Path ".git") {
    Write-Host "[OK] Git repository already initialized" -ForegroundColor Green
} else {
    Write-Host "Initializing Git repository..." -ForegroundColor Yellow
    git init
    Write-Host "[OK] Git repository initialized" -ForegroundColor Green
}

# Add all files
Write-Host "Adding files to Git..." -ForegroundColor Yellow
git add .
Write-Host "[OK] Files added" -ForegroundColor Green

# Check if there are changes to commit
$status = git status --porcelain 2>&1
if ($status) {
    Write-Host "Creating initial commit..." -ForegroundColor Yellow
    git commit -m "Initial commit: Microservices blogging platform with frontend and backend"
    Write-Host "[OK] Commit created" -ForegroundColor Green
} else {
    Write-Host "No changes to commit" -ForegroundColor Yellow
}

# Check if remote exists
try {
    $remote = git remote get-url origin 2>$null
    if ($remote) {
        Write-Host "[OK] Remote repository already configured: $remote" -ForegroundColor Green
        Write-Host ""
        Write-Host "To push, run:" -ForegroundColor Cyan
        Write-Host "  git push -u origin main" -ForegroundColor White
    } else {
        Write-Host ""
        Write-Host "=== Next Steps ===" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "1. Create a new repository on GitHub:" -ForegroundColor Yellow
        Write-Host "   https://github.com/new" -ForegroundColor White
        Write-Host ""
        Write-Host "2. DO NOT initialize with README, .gitignore, or license" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "3. After creating, run these commands (replace YOUR_USERNAME and REPO_NAME):" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "   git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git" -ForegroundColor White
        Write-Host "   git branch -M main" -ForegroundColor White
        Write-Host "   git push -u origin main" -ForegroundColor White
        Write-Host ""
    }
} catch {
    Write-Host ""
    Write-Host "=== Next Steps ===" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "1. Create a new repository on GitHub:" -ForegroundColor Yellow
    Write-Host "   https://github.com/new" -ForegroundColor White
    Write-Host ""
    Write-Host "2. DO NOT initialize with README, .gitignore, or license" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "3. After creating, run these commands (replace YOUR_USERNAME and REPO_NAME):" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "   git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git" -ForegroundColor White
    Write-Host "   git branch -M main" -ForegroundColor White
    Write-Host "   git push -u origin main" -ForegroundColor White
    Write-Host ""
}

Write-Host ""
Write-Host "=== Done ===" -ForegroundColor Green
