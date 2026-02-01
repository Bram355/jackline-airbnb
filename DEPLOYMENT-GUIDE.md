# 🚀 DEPLOYMENT GUIDE - Jackline's Airbnb Website

## ✅ Your Project is Ready!

All files are configured and ready to deploy. Follow these steps:

---

## STEP 1: Create GitHub Repository

1. Go to https://github.com
2. Click the **"+"** button (top right) → **"New repository"**
3. Name it: `jackline-airbnb` (or any name you want)
4. Keep it **Public**
5. **DO NOT** check "Add README" (we already have one)
6. Click **"Create repository"**

---

## STEP 2: Upload Your Code to GitHub

### Option A: Using GitHub Web Interface (EASIEST)
1. On your new repository page, click **"uploading an existing file"**
2. Drag and drop ALL files from the `airbnb-project` folder
3. Scroll down and click **"Commit changes"**

### Option B: Using Git Command Line
Open terminal/command prompt in the `airbnb-project` folder:

```bash
git init
git add .
git commit -m "Initial commit - Jackline's Airbnb website"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/jackline-airbnb.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your GitHub username.

---

## STEP 3: Deploy to Vercel (FREE HOSTING)

1. Go to https://vercel.com
2. Click **"Sign Up"** → Sign up with GitHub
3. After signing in, click **"New Project"**
4. Find your `jackline-airbnb` repository → Click **"Import"**
5. Vercel will auto-detect it's a Vite project
6. Click **"Deploy"** (don't change anything!)
7. Wait 2-3 minutes... ⏳
8. **DONE!** 🎉 Your site is LIVE!

You'll get a URL like: `jackline-airbnb.vercel.app`

---

## STEP 4: Test Your Site

1. Click your Vercel URL
2. Test booking flow
3. Check all 4 units and photos
4. Try making a test booking
5. Check M-Pesa payment instructions

---

## STEP 5: Share Your Link!

Your website is now LIVE! Share it on:
- WhatsApp Status
- Facebook
- Instagram
- Twitter
- Direct messages to potential clients

---

## 🎯 ADMIN DASHBOARD

To access admin dashboard:
- Go to: `your-site-url.vercel.app` (we'll add /admin route later)
- For now, the admin dashboard file is ready in `src/AdminDashboard.jsx`
- We can set it up as a separate page if needed

---

## 🔧 UPDATES & CHANGES

When you need to update:
1. Upload new files to GitHub (same way as before)
2. Vercel automatically redeploys! (Auto-magic! ✨)

---

## 📞 NEED HELP?

Contact support or ask me for help!

---

## 🎉 CONGRATULATIONS!

Your professional Airbnb booking website is LIVE!
Start taking bookings and making money! 💰
