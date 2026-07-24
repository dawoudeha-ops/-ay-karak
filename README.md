# ÇAY KARAK CAFE — Luxury Yemeni Tea House PWA

Premium multilingual (EN / TR / AR with RTL) restaurant website with a full admin dashboard. Built for menu browsing, WhatsApp ordering, QR-code table service, and self-service content management — no code changes needed after deploy.

**Live preview:** https://premium-karak.preview.emergentagent.com

## ⚡ Admin Panel — Quick Reference

| Item | Value |
|---|---|
| Login URL | `/admin/login` (also linked from site footer) |
| Dashboard URL | `/admin` |
| Username | *(none — password-only)* |
| **Default password** | `D1234dd` |
| Change password at | `/admin` → **Security** tab |

From the dashboard you can, with no code:
- Add / edit / delete / duplicate / hide / reorder products
- Change prices, descriptions, badges (New / Best Seller / Hot / Offer / Featured), category
- Upload product / logo / hero / background / OG images (drag-drop)
- Manage categories (add / edit / delete)
- Read customer orders (WhatsApp orders are logged)
- Approve or delete reviews (trilingual)
- Generate QR codes for the website, every category, every product (PNG + SVG download)
- Change theme colors and fonts (Appearance tab) with live preview
- Edit restaurant name, WhatsApp, phone, email, Instagram, Facebook, TikTok, YouTube, Twitter, Google Maps
- Edit trilingual address, working hours, about, footer note
- Edit SEO title / description / keywords / OG share image
- Export / import the whole menu as CSV (Google Sheets–friendly)
- Change the admin password

## 🧱 Stack
- **Frontend**: React 19 + React Router + Tailwind CSS + Framer Motion + Shadcn UI + Sonner + Lucide icons + qrcode.react
- **Backend**: FastAPI (Python 3.11) + Motor (async MongoDB) + JWT auth (PyJWT) + Bcrypt
- **Database**: MongoDB
- **Multilingual**: In-app i18n (EN, TR, AR) with RTL layout for Arabic

## 📁 Folder Structure

```
/app
├── README.md
├── DEPLOYMENT.md
├── netlify.toml
├── .gitignore
├── backend/
│   ├── .env                    # local secrets (never commit)
│   ├── .env.example            # template for other envs
│   ├── requirements.txt
│   ├── server.py               # all API routes + models + seed
│   └── tests/
│       └── test_admin_v2.py
└── frontend/
    ├── .env                    # local frontend envs
    ├── .env.example
    ├── package.json
    ├── craco.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── public/
    │   ├── index.html
    │   └── manifest.json       # PWA
    └── src/
        ├── App.js
        ├── App.css
        ├── index.js
        ├── index.css           # theme tokens, fonts, utility classes
        ├── components/
        │   ├── site/
        │   │   ├── Header.jsx
        │   │   ├── Footer.jsx  # has admin link
        │   │   ├── WhatsAppFloat.jsx
        │   │   ├── ProductCard.jsx
        │   │   └── ImageUpload.jsx
        │   └── ui/             # shadcn primitives (50+)
        ├── context/
        │   └── AppContext.jsx  # language + admin token + theme
        ├── i18n/
        │   └── translations.js # EN / TR / AR strings
        ├── pages/
        │   ├── Home.jsx
        │   ├── Menu.jsx
        │   ├── ProductDetail.jsx
        │   ├── Gallery.jsx     # + About + Contact
        │   ├── AdminLogin.jsx
        │   ├── AdminDashboard.jsx
        │   └── admin/
        │       ├── QRCodesTab.jsx
        │       ├── AppearanceTab.jsx
        │       ├── ImagesTab.jsx
        │       ├── DataSyncTab.jsx
        │       └── SecurityTab.jsx
        └── hooks/, lib/, constants/
```

## 🌐 Public API Routes (all prefixed `/api`)

Guest / read-only:
- `GET  /api/categories`
- `GET  /api/products` (`?category_id=`, `?badge=`, `?search=`)
- `GET  /api/products/featured`
- `GET  /api/products/{id}` (increments views)
- `GET  /api/reviews`
- `GET  /api/settings`
- `GET  /api/images/{img_id}` (uploaded image bytes)
- `POST /api/orders` (log a WhatsApp order)
- `POST /api/track/visit` (analytics)

Admin (Bearer JWT required):
- `POST /api/admin/login` `{password}` → `{token}`
- `GET  /api/admin/verify`
- `POST /api/admin/change-password` `{current, new}`
- `POST /api/admin/upload` (multipart image → returns `/api/images/<id>`)
- `GET  /api/admin/images` / `DELETE /api/admin/images/{id}`
- `POST /api/admin/products` / `PUT /api/admin/products/{id}` / `DELETE …` / `POST /api/admin/products/{id}/duplicate`
- `POST /api/admin/products/reorder`
- `POST /api/admin/products/bulk-delete`
- `POST /api/admin/products/bulk-visibility`
- `POST /api/admin/categories` / `PUT /api/admin/categories/{id}` / `DELETE …`
- `GET  /api/admin/orders` / `PUT /api/admin/orders/{id}`
- `POST /api/admin/reviews` / `DELETE /api/admin/reviews/{id}`
- `PUT  /api/admin/settings`
- `GET  /api/admin/analytics`
- `GET  /api/admin/export/products.csv` / `POST /api/admin/import/products.csv`
- `GET  /api/admin/export/orders.csv`

## 🚀 Local Development

```bash
# 1. Backend
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env      # then edit .env
uvicorn server:app --reload --port 8001

# 2. Frontend
cd frontend
cp .env.example .env      # then edit .env
yarn install
yarn start                # http://localhost:3000
```

The backend seeds 4 categories, 24 products, and 3 reviews on first startup if the database is empty.

## 🌍 Environment Variables

**backend/.env**
```
MONGO_URL=mongodb://localhost:27017
DB_NAME=caykarak
CORS_ORIGINS=*
JWT_SECRET=change-me-to-a-long-random-string
ADMIN_PASSWORD=D1234dd
WHATSAPP_NUMBER=05431075020
```

**frontend/.env**
```
REACT_APP_BACKEND_URL=http://localhost:8001
```

## 🚢 Deploying

See [DEPLOYMENT.md](./DEPLOYMENT.md) for step-by-step guides (Emergent, Netlify + Render + MongoDB Atlas, custom domain).

## 🔌 Optional Integrations

- **Google Sheets sync** — Not required. The admin panel provides one-click CSV export/import from the **CSV / Sheets** tab. Open the CSV in Google Sheets, edit anything, download as CSV, re-import — that's the full sync loop.
- **Cloudinary** — Not required. Images uploaded through the admin are stored server-side (MongoDB) and served with immutable cache headers under `/api/images/<id>`. Swapping to Cloudinary later is a small change in `components/site/ImageUpload.jsx` and one backend endpoint.

## 📜 License
Private / commercial. All rights reserved by the restaurant owner.
