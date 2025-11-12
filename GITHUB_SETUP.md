# GitHub Setup Guide

## Step 1: Install Git

1. Download Git for Windows: https://git-scm.com/download/win
2. Run the installer (use default options)
3. Restart your terminal/PowerShell after installation

## Step 2: Configure Git (First Time Only)

```powershell
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

## Step 3: Initialize and Push to GitHub

### A. Initialize Git Repository

```powershell
cd C:\Users\Anantpreet\Desktop\Final
git init
```

### B. Add All Files

```powershell
git add .
```

### C. Create Initial Commit

```powershell
git commit -m "Initial commit: Microservices blogging platform"
```

### D. Create GitHub Repository

1. Go to https://github.com/new
2. Repository name: `microservices-blog-platform` (or any name you like)
3. **DO NOT** initialize with README, .gitignore, or license (we already have files)
4. Click "Create repository"

### E. Connect and Push

After creating the repo, GitHub will show you commands. Use these:

```powershell
# Replace YOUR_USERNAME and REPO_NAME with your actual values
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git
git branch -M main
git push -u origin main
```

---

## Alternative: Use GitHub Desktop (Easier)

1. Download GitHub Desktop: https://desktop.github.com/
2. Sign in with your GitHub account
3. Click "File" → "Add Local Repository"
4. Select: `C:\Users\Anantpreet\Desktop\Final`
5. Click "Publish repository" button
6. Choose name and click "Publish"

---

## Quick Command Summary (After Git is Installed)

```powershell
cd C:\Users\Anantpreet\Desktop\Final
git init
git add .
git commit -m "Initial commit: Microservices blogging platform"
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git
git branch -M main
git push -u origin main
```

---

## What Gets Pushed

✅ **Will be pushed:**
- All source code
- Configuration files
- Documentation
- Docker files

❌ **Will NOT be pushed (ignored by .gitignore):**
- `node_modules/` folders
- `.next/` build folder
- `.env` files
- Log files
- Docker volumes

---

## Troubleshooting

### If you get "fatal: not a git repository"
```powershell
cd C:\Users\Anantpreet\Desktop\Final
git init
```

### If you get authentication errors
Use GitHub Personal Access Token instead of password:
1. Go to GitHub → Settings → Developer settings → Personal access tokens
2. Generate new token (classic)
3. Select `repo` scope
4. Use token as password when pushing

### If you want to update later
```powershell
git add .
git commit -m "Update: description of changes"
git push
```

