# ÇAY KARAK CAFE — Product Requirements Document

## Original Problem Statement
Build a COMPLETE, PRODUCTION-READY PWA for ÇAY KARAK CAFE — a luxury Yemeni tea house. Multi-language (Arabic RTL, Turkish, English). Menu with categories, product details, WhatsApp orders. Admin dashboard for products, categories, orders, reviews, settings, analytics.

Requested stack: Next.js + Google Sheets + Cloudinary + Netlify.
Implemented stack: React + FastAPI + MongoDB (Emergent environment).

## Personas
- Guest / diner — browses menu on mobile, orders via WhatsApp.
- Café admin — manages menu, prices, offers, reviews, and reads analytics.

## Core Requirements (static)
- Trilingual (EN / TR / AR) with instant language switching and RTL support.
- Luxury dark theme, gold accents, Cormorant Garamond + Montserrat typography.
- Menu categories: Hot Drinks, Chapati, Yemeni Dishes, Cold Drinks (24 seeded items).
- WhatsApp deep-linked ordering per product with quantity and notes.
- Admin dashboard with JWT auth (password: D1234dd).
- PWA manifest, mobile-first, framer-motion animations.

## Implemented (2026-02)
- FastAPI backend with categories/products/orders/reviews/settings/analytics endpoints.
- MongoDB models with trilingual `name`/`description` objects.
- JWT admin auth, seed-on-startup with 4 categories, 24 products, 3 reviews.
- React frontend: Home (hero, categories, featured, story, reviews, contact/map), Menu (filters, search, sort, category pills), Product Detail (gallery, qty, WhatsApp order, related), Gallery / About / Contact pages.
- Admin panel with 6 tabs: overview stats, products CRUD (add/edit/dup/delete), categories CRUD, orders list, reviews CRUD, settings editor.
- WhatsApp floating button with wa.me deep link.
- Language switcher persists to localStorage; RTL toggled via `dir` attribute.
- Sonner toast notifications.

## Backlog / P1
- Cloudinary image upload (replace URL input in admin).
- Google Sheets sync (bidirectional).
- QR-code generator for products/categories.
- Coupon/discount engine + scheduled prices.
- Instagram grid via Instagram Basic Display API.
- Full PWA service worker + offline cache.

## Backlog / P2
- Image cropper in admin.
- Customer accounts and favorites.
- Reservations (table booking).
- Multi-branch support.

## Auth / Test Credentials
See `/app/memory/test_credentials.md`.
