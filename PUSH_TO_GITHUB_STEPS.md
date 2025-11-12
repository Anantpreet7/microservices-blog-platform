# Push to GitHub - Step by Step Guide
## Username: Anantpreet7

## STEP 1: Install Git (If Not Already Installed)

1. Download Git: https://git-scm.com/download/win
2. Run installer (use default options)
3. **Restart PowerShell** after installation

---

## STEP 2: Create GitHub Repository

1. Go to: https://github.com/new
2. Repository name: `microservices-blog-platform` (or any name you like)
3. Description: "Microservices blogging platform with Node.js, Express, MongoDB, and Next.js"
4. Choose: **Public** or **Private**
5. **IMPORTANT:** DO NOT check "Add a README file", "Add .gitignore", or "Choose a license"
6. Click **"Create repository"**

---

## STEP 3: Run These Commands in PowerShell

**Copy and paste these commands one by one:**

```powershell
# Navigate to your project
cd C:\Users\Anantpreet\Desktop\Final

# Initialize Git repository
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: Microservices blogging platform"

# Add your GitHub repository as remote (replace REPO_NAME with your actual repo name)
git remote add origin https://github.com/Anantpreet7/REPO_NAME.git

# Rename branch to main
git branch -M main

# Push to GitHub
git push -u origin main
```

**Note:** Replace `REPO_NAME` with the actual name you chose in Step 2.

---

## STEP 4: Authentication

When you run `git push`, you'll be asked for credentials:

**Option A: Personal Access Token (Recommended)**
1. Go to: https://github.com/settings/tokens
2. Click "Generate new token (classic)"
3. Name it: "Final Project"
4. Select scope: **repo** (check the box)
5. Click "Generate token"
6. **Copy the token** (you won't see it again!)
7. When prompted for password, paste the token

**Option B: GitHub Desktop**
- Download: https://desktop.github.com/
- Sign in with your GitHub account
- It will handle authentication automatically

---

## Quick Command Summary

After creating the repo named `microservices-blog-platform`:

```powershell
cd C:\Users\Anantpreet\Desktop\Final
git init
git add .
git commit -m "Initial commit: Microservices blogging platform"
git remote add origin https://github.com/Anantpreet7/microservices-blog-platform.git
git branch -M main
git push -u origin main
```

---

## Troubleshooting

### "git is not recognized"
- Git is not installed or PowerShell wasn't restarted
- Install Git and restart PowerShell

### "fatal: remote origin already exists"
```powershell
git remote remove origin
git remote add origin https://github.com/Anantpreet7/REPO_NAME.git
```

### "Authentication failed"
- Use Personal Access Token instead of password
- Or use GitHub Desktop

### "Repository not found"
- Make sure the repository name matches exactly
- Check that you created the repo on GitHub first

