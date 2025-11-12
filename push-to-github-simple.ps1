# Simple GitHub Push Script for Anantpreet7
# Make sure Git is installed first!

Write-Host "=== Pushing to GitHub (Anantpreet7) ===" -ForegroundColor Green
Write-Host ""

# Get repository name from user
$repoName = Read-Host "Enter your GitHub repository name (e.g., microservices-blog-platform)"

if ([string]::IsNullOrWhiteSpace($repoName)) {
    Write-Host "Repository name cannot be empty!" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Repository will be: https://github.com/Anantpreet7/$repoName" -ForegroundColor Cyan
Write-Host ""

# Navigate to project
Set-Location "C:\Users\Anantpreet\Desktop\Final"

# Initialize if needed
if (-not (Test-Path ".git")) {
    Write-Host "Initializing Git repository..." -ForegroundColor Yellow
    git init
}

# Add all files
Write-Host "Adding files..." -ForegroundColor Yellow
git add .

# Commit
Write-Host "Creating commit..." -ForegroundColor Yellow
git commit -m "Initial commit: Microservices blogging platform" 2>&1 | Out-Null

# Remove existing remote if any
git remote remove origin 2>$null

# Add remote
Write-Host "Adding remote repository..." -ForegroundColor Yellow
git remote add origin "https://github.com/Anantpreet7/$repoName.git"

# Set branch to main
git branch -M main 2>$null

Write-Host ""
Write-Host "=== Ready to Push ===" -ForegroundColor Green
Write-Host ""
Write-Host "Now run this command:" -ForegroundColor Cyan
Write-Host "  git push -u origin main" -ForegroundColor White
Write-Host ""
Write-Host "You'll be asked for credentials:" -ForegroundColor Yellow
Write-Host "  Username: Anantpreet7" -ForegroundColor White
Write-Host "  Password: Use a Personal Access Token (not your GitHub password)" -ForegroundColor White
Write-Host ""
Write-Host "Get token from: https://github.com/settings/tokens" -ForegroundColor Cyan
Write-Host ""

