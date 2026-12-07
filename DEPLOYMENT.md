# Deploying Campus Connect (Vercel + Render + Hosted PostgreSQL)

Follow these beginner-friendly steps to publish **Campus Connect** on the internet using free tiers on **GitHub**, **Render**, and **Vercel**.

---

## Before You Start (Free vs. Paid Note)
- **Vercel Hobby (Frontend):** Free for personal projects.
- **Render Web Service (Backend):** Free tier sleeps after 15 minutes of inactivity (first request takes ~30 seconds to wake up).
- **Render Free PostgreSQL:** Free tier expires after 30 days. *(If you want a permanent free PostgreSQL database, you can use a free Neon or Supabase PostgreSQL connection string instead of Render's free DB.)*
- **Security:** `.gitignore` excludes `backend/.env`, `frontend/.env.local`, and `backend/.demo-data/` so your local secrets are never pushed to GitHub.

---

## Step 1: Push Your Code to GitHub
Create a new empty repository on GitHub (e.g. `campus-connect-forum`), then run in your workspace root:

```powershell
git init
git add .
git status   # Confirm backend/.env and frontend/.env.local are NOT listed
git commit -m "Prepare Campus Connect for deployment"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/campus-connect-forum.git
git push -u origin main
```

---

## Step 2: Deploy Backend + Hosted PostgreSQL on Render
This repo includes [render.yaml](render.yaml), which sets up both the **NestJS backend** and **PostgreSQL database** automatically:

1. Sign in to **Render** (https://render.com) with GitHub.
2. Click **New +** → **Blueprint** and select your `campus-connect-forum` repository.
3. Review the free-tier services in `render.yaml`:
   - `janavi-campus-connect-db` (PostgreSQL, `plan: free`)
   - `campus-connect-backend` (Node web service, `rootDir: backend`, `plan: free`)
4. When prompted for `FRONTEND_URL`, enter `http://localhost:3000` temporarily (we will update it to your Vercel URL in Step 4).
5. Click **Apply**. Wait ~2–3 minutes until `campus-connect-backend` shows **Live**.
6. Copy your backend URL (e.g. `https://campus-connect-backend.onrender.com`) and verify:
   - Open `https://YOUR-BACKEND.onrender.com/health` → should return `{"status":"ok","service":"campus-connect-backend","mode":"postgres","databaseConnected":true}`.
7. *(Optional)* Seed sample posts in Render Dashboard → `campus-connect-backend` → **Shell**:
   ```bash
   npm run prisma:seed
   ```

---

## Step 3: Deploy Frontend on Vercel
1. Sign in to **Vercel** (https://vercel.com) with GitHub.
2. Click **Add New...** → **Project** and import `campus-connect-forum`.
3. Under **Configure Project**:
   - **Root Directory:** click **Edit** and select `frontend`.
   - **Framework Preset:** `Next.js` (auto-detected).
4. Open **Environment Variables** and add both:
   - `NEXT_PUBLIC_API_URL` = `https://YOUR-BACKEND.onrender.com` *(no trailing slash)*
   - `NEXT_PUBLIC_SOCKET_URL` = `https://YOUR-BACKEND.onrender.com` *(no trailing slash)*
5. Click **Deploy** and copy your Vercel URL (e.g. `https://campus-connect-forum.vercel.app`).

---

## Step 4: Connect Vercel URL to Render CORS
1. Go back to **Render** → `campus-connect-backend` → **Environment**.
2. Set `FRONTEND_URL` to your exact Vercel URL (e.g. `https://campus-connect-forum.vercel.app`, no trailing slash).
   - *(Tip: you can comma-separate multiple URLs if you also test preview links.)*
3. Save changes — Render will automatically redeploy in ~1 minute.

---

## Step 5: Verify Production Deployment
1. Open your Vercel URL in your browser and confirm the top banner says **Connected to PostgreSQL**.
2. Register a new account, sign in, create a discussion, and add a reply.
3. Open **Chat** in two separate browser tabs (or incognito + normal window) with two accounts and confirm real-time messages and typing indicators work over HTTPS/WSS.