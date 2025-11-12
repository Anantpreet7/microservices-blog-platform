# Frontend Setup Guide

## ✅ Current Status

- ✅ **Dependencies Installed:** `npm install --legacy-peer-deps` completed
- ✅ **Dev Server Starting:** Running in background
- ⚠️ **Environment Variable:** Need to set `NEXT_PUBLIC_API_URL`

---

## 🚀 Starting Frontend

### Option 1: Set Environment Variable in Command (Recommended)

**Open a NEW Terminal/PowerShell:**

```powershell
cd C:\Users\Anantpreet\Desktop\Final\frontend
$env:NEXT_PUBLIC_API_URL="http://localhost:8080"
npm run dev
```

**Wait for:**
```
✓ Ready in X seconds
○ Local: http://localhost:3000
```

---

### Option 2: Create .env.local File

**Create file:** `frontend/.env.local`

**Content:**
```
NEXT_PUBLIC_API_URL=http://localhost:8080
```

**Then run:**
```powershell
cd C:\Users\Anantpreet\Desktop\Final\frontend
npm run dev
```

---

## ✅ Verification

1. **Check if frontend is running:**
   - Open browser: http://localhost:3000
   - Should see the blog platform UI

2. **Check backend connection:**
   - Frontend should be able to call: http://localhost:8080/api/v1/posts
   - Check browser console for any API errors

---

## 🛠️ Troubleshooting

### Frontend won't start:
```powershell
# Clear Next.js cache
cd C:\Users\Anantpreet\Desktop\Final\frontend
Remove-Item -Recurse -Force .next -ErrorAction SilentlyContinue
npm run dev
```

### API connection errors:
- ✅ Check backend is running: http://localhost:8080/health
- ✅ Check environment variable is set: `$env:NEXT_PUBLIC_API_URL`
- ✅ Check CORS in gateway (should allow http://localhost:3000)

### Port 3000 already in use:
```powershell
# Find what's using port 3000
netstat -ano | findstr :3000

# Or use different port
$env:PORT=3001; npm run dev
```

---

## 📋 Quick Commands

```powershell
# Navigate to frontend
cd C:\Users\Anantpreet\Desktop\Final\frontend

# Install dependencies (if needed)
npm install --legacy-peer-deps

# Start dev server
$env:NEXT_PUBLIC_API_URL="http://localhost:8080"
npm run dev

# Build for production
npm run build
npm start
```

---

## 🎯 For Presentation

**Before presentation:**
1. ✅ Backend running (port 8080)
2. ✅ Frontend dependencies installed
3. ✅ Start frontend with environment variable set
4. ✅ Verify: http://localhost:3000 opens

**During presentation:**
- Show frontend UI
- Demonstrate login/register
- Create posts
- Add comments
- Show API calls in browser DevTools

---

## ⚠️ Important Notes

1. **Environment Variable:** Must be set before starting `npm run dev`
2. **Backend Must Be Running:** Frontend needs backend on port 8080
3. **CORS:** Gateway should allow http://localhost:3000 (already configured)
4. **Dependencies:** Use `--legacy-peer-deps` due to React 19 compatibility

---

## ✅ Status Check

- [x] Dependencies installed
- [ ] Environment variable set
- [ ] Dev server running
- [ ] Frontend accessible at http://localhost:3000
- [ ] Can connect to backend API


