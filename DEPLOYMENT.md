# Deployment Guide — ÇAY KARAK CAFE

## Option A — Emergent (easiest, already deployed)

Your app is already live at `https://premium-karak.emergent.host`. To attach your own domain:

1. Open your Emergent project → **Deploy** page.
2. Click **Link domain**, type your domain (e.g. `caykarak.com`).
3. Click **Entri** and follow the DNS instructions at your registrar.
4. Wait 5–15 minutes for DNS propagation (up to 24h globally).
5. If it doesn't work, remove all existing `A` records for the domain and re-run "Entri".

Any code changes made in the preview environment must be re-deployed from the Deploy page to be reflected on the live domain.

---

## Option B — Self-hosted (Netlify + Render + MongoDB Atlas)

Netlify hosts static React sites but does **not** run FastAPI. You need three services:

### 1. Database — MongoDB Atlas
1. Create free cluster at https://cloud.mongodb.com.
2. Add a database user, whitelist `0.0.0.0/0` (or specific IPs).
3. Copy the connection string (looks like `mongodb+srv://user:pass@cluster0.xxx.mongodb.net`).

### 2. Backend — Render.com (recommended)
1. Push this repo to GitHub.
2. On Render → **New Web Service** → connect the repo.
3. Root directory: `backend`
4. Build command: `pip install -r requirements.txt`
5. Start command: `uvicorn server:app --host 0.0.0.0 --port $PORT`
6. Environment variables:
   ```
   MONGO_URL=<your Atlas connection string>
   DB_NAME=caykarak
   CORS_ORIGINS=https://<your-netlify-site>.netlify.app,https://caykarak.com
   JWT_SECRET=<long random string>
   ADMIN_PASSWORD=<your admin password>
   WHATSAPP_NUMBER=05431075020
   ```
7. Deploy → note the URL (e.g. `https://caykarak-api.onrender.com`).

Alternate hosts with identical steps: Railway, Fly.io, DigitalOcean App Platform.

### 3. Frontend — Netlify
1. In Netlify → **Add new site** → connect the same GitHub repo.
2. Base directory: `frontend`
3. Build command: `yarn build`
4. Publish directory: `frontend/build`
5. Environment variable:
   ```
   REACT_APP_BACKEND_URL=https://caykarak-api.onrender.com
   ```
6. Deploy. The `netlify.toml` in the repo root pre-fills these settings.

### 4. Custom domain on Netlify
1. Site settings → **Domain management** → **Add domain**.
2. Update your registrar's DNS to Netlify's records (CNAME or Netlify DNS).
3. Enable HTTPS (Let's Encrypt is automatic).

### 5. First-run checklist
- Visit `https://<your-domain>/admin/login`, sign in with your `ADMIN_PASSWORD`.
- On the **Security** tab, change the password immediately.
- On **Settings**, update WhatsApp number, address, socials, logo, hero image, SEO metadata.
- On **Appearance**, tweak colors/fonts if desired.
- On **Products**, edit prices, upload real product photos.
- On **QR Codes**, print QRs for tables.
- Optional: use **CSV / Sheets** to mass-edit menu in Google Sheets.

---

## Option C — Docker (backend only, sample)

Add this `Dockerfile` in `backend/`:
```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 8001
CMD ["uvicorn", "server:app", "--host", "0.0.0.0", "--port", "8001"]
```
Then `docker build -t caykarak-api . && docker run -p 8001:8001 --env-file .env caykarak-api`.

---

## Troubleshooting

**Frontend loads but products are empty**  
Wrong `REACT_APP_BACKEND_URL`. Open browser DevTools → Network → confirm requests go to the correct API URL.

**CORS error**  
Add your frontend URL to backend's `CORS_ORIGINS` env var (comma-separated) and redeploy the backend.

**Admin login says "Invalid password"**  
Check `ADMIN_PASSWORD` env value on the backend host. If you've already changed it via the Security tab, use the new one — DB-stored password overrides env.

**Uploaded images don't appear after redeploy**  
Free Render disks are ephemeral, but images are stored in **MongoDB**, so they persist as long as Atlas is intact. If you switch DBs, re-upload.
