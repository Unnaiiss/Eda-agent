# 🚀 Deployment Guide - Split Deployment

Deploy your Data Insights Agent with frontend on Vercel and backend on Render.

## 📋 Prerequisites

- GitHub account with repository: `Unnaiiss/Eda-agent`
- Vercel account (free): https://vercel.com
- Render account (free): https://render.com
- Google Gemini API key

---

## 🎯 Deployment Order

> [!IMPORTANT]
> Deploy **BACKEND FIRST** to get the API URL for frontend configuration

---

## Part 1: Deploy Backend to Render

### Step 1: Create Render Account
1. Go to https://render.com
2. Click "Get Started for Free"
3. Sign up with your GitHub account

### Step 2: Create New Web Service
1. Click "New +" button (top right)
2. Select "Web Service"
3. Click "Connect account" to link GitHub
4. Find and select `Unnaiiss/Eda-agent` repository
5. Click "Connect"

### Step 3: Configure Service
Fill in the following settings:

| Setting | Value |
|---------|-------|
| **Name** | `eda-agent-backend` |
| **Region** | Oregon (US West) or closest to you |
| **Branch** | `main` |
| **Root Directory** | `backend` |
| **Runtime** | `Python 3` |
| **Build Command** | `pip install -r requirements.txt` |
| **Start Command** | `uvicorn main:app --host 0.0.0.0 --port $PORT` |
| **Plan** | `Free` |

### Step 4: Add Environment Variables
1. Scroll to "Environment Variables" section
2. Click "Add Environment Variable"
3. Add these variables:

| Key | Value |
|-----|-------|
| `GEMINI_API_KEY` | Your Gemini API key |
| `ENVIRONMENT` | `production` |
| `PYTHON_VERSION` | `3.11.0` |

### Step 5: Deploy
1. Click "Create Web Service"
2. Wait 5-10 minutes for deployment
3. Once deployed, copy your backend URL
   - Example: `https://eda-agent-backend.onrender.com`
4. **Save this URL** - you'll need it for frontend deployment

### Step 6: Test Backend
Visit: `https://your-backend-url.onrender.com/`

You should see:
```json
{"message": "Small Business Data Insights Agent Backend"}
```

---

## Part 2: Deploy Frontend to Vercel

### Step 1: Create Vercel Account
1. Go to https://vercel.com
2. Click "Sign Up"
3. Sign up with your GitHub account

### Step 2: Import Project
1. Click "Add New..." → "Project"
2. Find `Unnaiiss/Eda-agent` repository
3. Click "Import"

### Step 3: Configure Project

| Setting | Value |
|---------|-------|
| **Framework Preset** | Vite |
| **Root Directory** | `./` (leave as is) |
| **Build Command** | `npm run build` |
| **Output Directory** | `dist` |
| **Install Command** | `npm install` |

### Step 4: Add Environment Variable
1. Click "Environment Variables" section
2. Add variable:

| Key | Value |
|-----|-------|
| `VITE_API_URL` | `https://your-backend-url.onrender.com` |

> Replace with your actual Render backend URL from Part 1

### Step 5: Deploy
1. Click "Deploy"
2. Wait 2-3 minutes for deployment
3. Once deployed, click "Visit" to see your live site!

---

## ✅ Verification

### 1. Test Backend
```bash
curl https://your-backend-url.onrender.com/
```

Expected response:
```json
{"message": "Small Business Data Insights Agent Backend"}
```

### 2. Test Frontend
1. Visit your Vercel URL (e.g., `https://eda-agent.vercel.app`)
2. Page should load without errors
3. Open browser console (F12) - no errors should appear

### 3. Test Full Integration
1. Click "Select CSV" and upload a sales CSV file
2. Wait for analysis to complete
3. Verify:
   - ✅ Insights panel shows AI-generated insights
   - ✅ Charts display correctly
   - ✅ Chatbot is enabled
   - ✅ Can ask questions and get responses

### 4. Check CORS
- Open browser DevTools (F12) → Console tab
- Upload a file
- Verify no CORS errors appear

---

## 🔧 Troubleshooting

### Backend Issues

**Problem:** Backend deployment fails
- Check Render logs for errors
- Verify `requirements.txt` is in `backend` directory
- Ensure `GEMINI_API_KEY` is set correctly

**Problem:** 500 Internal Server Error
- Check Render logs
- Verify API key is valid
- Check if Gemini API quota is exceeded

### Frontend Issues

**Problem:** Frontend can't connect to backend
- Verify `VITE_API_URL` is set correctly in Vercel
- Check if backend URL is accessible
- Verify CORS settings in `backend/main.py`

**Problem:** Build fails
- Check Vercel build logs
- Verify `package.json` has correct dependencies
- Try rebuilding: Deployments → Click "..." → "Redeploy"

### CORS Errors

**Problem:** "CORS policy" error in browser console
- Verify backend `main.py` includes Vercel domain in CORS origins
- Check `ENVIRONMENT=production` is set in Render
- Redeploy backend after CORS changes

---

## 📱 Your Live URLs

After deployment, save these URLs:

- **Frontend (Vercel):** `https://your-app.vercel.app`
- **Backend (Render):** `https://eda-agent-backend.onrender.com`

---

## 🔄 Updating Your Deployment

### Update Code
1. Make changes locally
2. Commit and push to GitHub:
   ```bash
   git add .
   git commit -m "Your update message"
   git push
   ```
3. Vercel and Render will automatically redeploy!

### Update Environment Variables
- **Vercel:** Settings → Environment Variables
- **Render:** Dashboard → Environment → Edit

---

## 💰 Free Tier Limits

### Vercel (Free)
- ✅ Unlimited deployments
- ✅ 100 GB bandwidth/month
- ✅ Automatic HTTPS

### Render (Free)
- ✅ 750 hours/month (enough for 24/7)
- ⚠️ Spins down after 15 min of inactivity
- ⚠️ First request after sleep takes ~30 seconds

> [!TIP]
> To keep backend awake, use a service like UptimeRobot to ping it every 10 minutes

---

## 🎉 Success!

Your Data Insights Agent is now live and accessible worldwide! 🚀

Share your Vercel URL with users to let them analyze their business data!
