"""ÇAY KARAK CAFE - FastAPI Backend"""
from fastapi import FastAPI, APIRouter, HTTPException, Depends, Header, Query, UploadFile, File
from fastapi.responses import JSONResponse, Response, StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import io
import csv
import base64
import logging
import uuid
import jwt
import bcrypt
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
from datetime import datetime, timezone, timedelta

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI(title="ÇAY KARAK CAFE API")
api_router = APIRouter(prefix="/api")

# ---------------------------------------------------------------------------
# Config
# ---------------------------------------------------------------------------
JWT_SECRET = os.environ.get("JWT_SECRET", "cay-karak-secret-key-change-in-prod")
JWT_ALG = "HS256"
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "D1234dd")
WHATSAPP_NUMBER = os.environ.get("WHATSAPP_NUMBER", "05431075020")


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def new_id() -> str:
    return str(uuid.uuid4())


# ---------------------------------------------------------------------------
# Models
# ---------------------------------------------------------------------------
class Translation(BaseModel):
    en: str = ""
    tr: str = ""
    ar: str = ""


class Category(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=new_id)
    slug: str
    name: Translation
    description: Translation = Field(default_factory=Translation)
    image: str = ""
    order: int = 0
    active: bool = True
    created_at: str = Field(default_factory=now_iso)


class Product(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=new_id)
    category_id: str
    name: Translation
    description: Translation = Field(default_factory=Translation)
    price: float
    currency: str = "TRY"
    image: str = ""
    gallery: List[str] = Field(default_factory=list)
    badges: List[str] = Field(default_factory=list)  # new, bestseller, hot, offer, featured
    tags: List[str] = Field(default_factory=list)
    ingredients: Translation = Field(default_factory=Translation)
    calories: Optional[int] = None
    prep_time: Optional[int] = None  # minutes
    allergens: List[str] = Field(default_factory=list)
    available: bool = True
    order: int = 0
    views: int = 0
    orders_count: int = 0
    created_at: str = Field(default_factory=now_iso)


class OrderItem(BaseModel):
    product_id: str
    product_name: str
    price: float
    quantity: int = 1


class Order(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=new_id)
    items: List[OrderItem]
    total: float
    customer_name: str = ""
    customer_phone: str = ""
    notes: str = ""
    language: str = "tr"
    status: str = "new"  # new, confirmed, delivered, cancelled
    created_at: str = Field(default_factory=now_iso)


class Review(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=new_id)
    name: str
    rating: int = 5
    comment: Translation
    avatar: str = ""
    approved: bool = True
    created_at: str = Field(default_factory=now_iso)


class Settings(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = "settings"
    restaurant_name: str = "ÇAY KARAK CAFE"
    logo: str = ""
    hero_image: str = ""
    background_image: str = ""
    whatsapp_number: str = WHATSAPP_NUMBER
    phone: str = ""
    email: str = ""
    address: Translation = Field(default_factory=Translation)
    google_maps_url: str = ""
    working_hours: Translation = Field(default_factory=Translation)
    instagram: str = ""
    facebook: str = ""
    twitter: str = ""
    tiktok: str = ""
    youtube: str = ""
    about: Translation = Field(default_factory=Translation)
    # Appearance
    color_primary: str = "#C5A059"
    color_primary_hover: str = "#D4AF37"
    color_background: str = "#0F0A06"
    color_surface: str = "#1A120B"
    color_text: str = "#FDFBF7"
    font_display: str = "Cormorant Garamond"
    font_body: str = "Montserrat"
    # SEO
    seo_title: str = "ÇAY KARAK CAFE — Luxury Yemeni Tea House"
    seo_description: str = "Premium Karak tea, chapati, and authentic Yemeni dishes."
    seo_keywords: str = "karak, cafe, yemeni, chapati, istanbul, tea"
    seo_og_image: str = ""
    # Footer / meta
    footer_note: Translation = Field(default_factory=Translation)
    copyright: str = ""
    updated_at: str = Field(default_factory=now_iso)


# ---------------------------------------------------------------------------
# Auth
# ---------------------------------------------------------------------------
class LoginRequest(BaseModel):
    password: str


def create_token(sub: str) -> str:
    payload = {
        "sub": sub,
        "exp": datetime.now(timezone.utc) + timedelta(days=7),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALG)


def require_admin(authorization: Optional[str] = Header(None)) -> str:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing bearer token")
    token = authorization.split(" ", 1)[1]
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALG])
        if payload.get("sub") != "admin":
            raise HTTPException(status_code=403, detail="Forbidden")
        return "admin"
    except jwt.PyJWTError as exc:
        raise HTTPException(status_code=401, detail=f"Invalid token: {exc}") from exc


# ---------------------------------------------------------------------------
# Utilities
# ---------------------------------------------------------------------------
async def clean(doc: dict) -> dict:
    if not doc:
        return doc
    doc.pop("_id", None)
    return doc


# ---------------------------------------------------------------------------
# Categories
# ---------------------------------------------------------------------------
@api_router.get("/categories")
async def list_categories(active_only: bool = True):
    q = {"active": True} if active_only else {}
    docs = await db.categories.find(q, {"_id": 0}).sort("order", 1).to_list(1000)
    return docs


@api_router.get("/categories/{cid}")
async def get_category(cid: str):
    doc = await db.categories.find_one({"id": cid}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Category not found")
    return doc


@api_router.post("/admin/categories")
async def create_category(data: Category, _: str = Depends(require_admin)):
    doc = data.model_dump()
    await db.categories.insert_one(doc)
    return await clean(doc)


@api_router.put("/admin/categories/{cid}")
async def update_category(cid: str, data: Dict[str, Any], _: str = Depends(require_admin)):
    data.pop("id", None)
    result = await db.categories.update_one({"id": cid}, {"$set": data})
    if result.matched_count == 0:
        raise HTTPException(404, "Category not found")
    doc = await db.categories.find_one({"id": cid}, {"_id": 0})
    return doc


@api_router.delete("/admin/categories/{cid}")
async def delete_category(cid: str, _: str = Depends(require_admin)):
    await db.categories.delete_one({"id": cid})
    return {"ok": True}


# ---------------------------------------------------------------------------
# Products
# ---------------------------------------------------------------------------
@api_router.get("/products")
async def list_products(
    category_id: Optional[str] = None,
    search: Optional[str] = None,
    badge: Optional[str] = None,
    available_only: bool = True,
    limit: int = 200,
):
    q: Dict[str, Any] = {}
    if available_only:
        q["available"] = True
    if category_id:
        q["category_id"] = category_id
    if badge:
        q["badges"] = badge
    docs = await db.products.find(q, {"_id": 0}).sort("order", 1).to_list(limit)
    if search:
        s = search.lower()
        docs = [
            d for d in docs
            if s in (d.get("name", {}).get("en", "") + d.get("name", {}).get("tr", "") + d.get("name", {}).get("ar", "")).lower()
        ]
    return docs


@api_router.get("/products/featured")
async def featured_products(limit: int = 6):
    docs = await db.products.find(
        {"available": True, "badges": {"$in": ["featured", "bestseller"]}},
        {"_id": 0}
    ).limit(limit).to_list(limit)
    return docs


@api_router.get("/products/{pid}")
async def get_product(pid: str):
    doc = await db.products.find_one({"id": pid}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Product not found")
    await db.products.update_one({"id": pid}, {"$inc": {"views": 1}})
    return doc


@api_router.post("/admin/products")
async def create_product(data: Product, _: str = Depends(require_admin)):
    doc = data.model_dump()
    await db.products.insert_one(doc)
    return await clean(doc)


@api_router.put("/admin/products/{pid}")
async def update_product(pid: str, data: Dict[str, Any], _: str = Depends(require_admin)):
    data.pop("id", None)
    result = await db.products.update_one({"id": pid}, {"$set": data})
    if result.matched_count == 0:
        raise HTTPException(404, "Product not found")
    doc = await db.products.find_one({"id": pid}, {"_id": 0})
    return doc


@api_router.delete("/admin/products/{pid}")
async def delete_product(pid: str, _: str = Depends(require_admin)):
    await db.products.delete_one({"id": pid})
    return {"ok": True}


@api_router.post("/admin/products/{pid}/duplicate")
async def duplicate_product(pid: str, _: str = Depends(require_admin)):
    doc = await db.products.find_one({"id": pid}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Product not found")
    doc["id"] = new_id()
    doc["created_at"] = now_iso()
    doc["views"] = 0
    doc["orders_count"] = 0
    if "name" in doc and isinstance(doc["name"], dict):
        for k in doc["name"]:
            doc["name"][k] = doc["name"][k] + " (Copy)"
    await db.products.insert_one(doc)
    return await clean(doc)


@api_router.post("/admin/products/reorder")
async def reorder_products(data: Dict[str, Any], _: str = Depends(require_admin)):
    """data = {"ids": ["id1", "id2", ...]} — assigns order based on index"""
    for i, pid in enumerate(data.get("ids", [])):
        await db.products.update_one({"id": pid}, {"$set": {"order": i}})
    return {"ok": True}


@api_router.post("/admin/products/bulk-delete")
async def bulk_delete_products(data: Dict[str, Any], _: str = Depends(require_admin)):
    ids = data.get("ids", [])
    await db.products.delete_many({"id": {"$in": ids}})
    return {"ok": True, "deleted": len(ids)}


@api_router.post("/admin/products/bulk-visibility")
async def bulk_visibility(data: Dict[str, Any], _: str = Depends(require_admin)):
    ids = data.get("ids", [])
    available = data.get("available", True)
    await db.products.update_many({"id": {"$in": ids}}, {"$set": {"available": available}})
    return {"ok": True, "updated": len(ids)}


# ---------------------------------------------------------------------------
# Image upload (stored in Mongo, served via /api/images/{id})
# ---------------------------------------------------------------------------
@api_router.post("/admin/upload")
async def upload_image(file: UploadFile = File(...), _: str = Depends(require_admin)):
    content = await file.read()
    if len(content) > 8 * 1024 * 1024:
        raise HTTPException(413, "Image too large (max 8MB)")
    img_id = new_id()
    ext = (file.filename or "").split(".")[-1].lower() or "jpg"
    doc = {
        "id": img_id,
        "filename": file.filename,
        "content_type": file.content_type or f"image/{ext}",
        "data": base64.b64encode(content).decode("ascii"),
        "size": len(content),
        "created_at": now_iso(),
    }
    await db.images.insert_one(doc)
    return {"id": img_id, "url": f"/api/images/{img_id}", "size": len(content)}


@api_router.get("/images/{img_id}")
async def get_image(img_id: str):
    doc = await db.images.find_one({"id": img_id}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Image not found")
    data = base64.b64decode(doc["data"])
    return Response(
        content=data,
        media_type=doc.get("content_type", "image/jpeg"),
        headers={"Cache-Control": "public, max-age=31536000, immutable"},
    )


@api_router.get("/admin/images")
async def list_images(_: str = Depends(require_admin)):
    docs = await db.images.find({}, {"_id": 0, "data": 0}).sort("created_at", -1).to_list(500)
    for d in docs:
        d["url"] = f"/api/images/{d['id']}"
    return docs


@api_router.delete("/admin/images/{img_id}")
async def delete_image(img_id: str, _: str = Depends(require_admin)):
    await db.images.delete_one({"id": img_id})
    return {"ok": True}


# ---------------------------------------------------------------------------
# CSV export / import (Google Sheets fallback)
# ---------------------------------------------------------------------------
@api_router.get("/admin/export/products.csv")
async def export_products_csv(_: str = Depends(require_admin)):
    products = await db.products.find({}, {"_id": 0}).to_list(1000)
    buf = io.StringIO()
    w = csv.writer(buf)
    w.writerow(["id", "category_id", "name_en", "name_tr", "name_ar",
                "description_en", "description_tr", "description_ar",
                "price", "currency", "image", "badges", "available", "order"])
    for p in products:
        n = p.get("name", {})
        d = p.get("description", {})
        w.writerow([
            p.get("id"), p.get("category_id"),
            n.get("en", ""), n.get("tr", ""), n.get("ar", ""),
            d.get("en", ""), d.get("tr", ""), d.get("ar", ""),
            p.get("price", 0), p.get("currency", "TRY"), p.get("image", ""),
            "|".join(p.get("badges", [])), p.get("available", True), p.get("order", 0),
        ])
    return Response(content=buf.getvalue(), media_type="text/csv",
                    headers={"Content-Disposition": "attachment; filename=products.csv"})


@api_router.post("/admin/import/products.csv")
async def import_products_csv(file: UploadFile = File(...), _: str = Depends(require_admin)):
    content = (await file.read()).decode("utf-8")
    reader = csv.DictReader(io.StringIO(content))
    updated = 0
    created = 0
    for row in reader:
        pid = row.get("id") or new_id()
        doc = {
            "id": pid,
            "category_id": row.get("category_id", ""),
            "name": {"en": row.get("name_en", ""), "tr": row.get("name_tr", ""), "ar": row.get("name_ar", "")},
            "description": {"en": row.get("description_en", ""), "tr": row.get("description_tr", ""), "ar": row.get("description_ar", "")},
            "price": float(row.get("price", 0) or 0),
            "currency": row.get("currency", "TRY"),
            "image": row.get("image", ""),
            "badges": [b for b in (row.get("badges", "").split("|")) if b],
            "available": row.get("available", "True").lower() in ("true", "1", "yes"),
            "order": int(row.get("order", 0) or 0),
        }
        existing = await db.products.find_one({"id": pid})
        if existing:
            await db.products.update_one({"id": pid}, {"$set": doc})
            updated += 1
        else:
            doc["created_at"] = now_iso()
            doc["gallery"] = [doc["image"]] if doc["image"] else []
            await db.products.insert_one(doc)
            created += 1
    return {"ok": True, "updated": updated, "created": created}


@api_router.get("/admin/export/orders.csv")
async def export_orders_csv(_: str = Depends(require_admin)):
    orders = await db.orders.find({}, {"_id": 0}).sort("created_at", -1).to_list(5000)
    buf = io.StringIO()
    w = csv.writer(buf)
    w.writerow(["id", "created_at", "items", "total", "notes", "status", "customer_name", "customer_phone"])
    for o in orders:
        items_str = "; ".join([f"{i.get('product_name')} x{i.get('quantity')}" for i in o.get("items", [])])
        w.writerow([o.get("id"), o.get("created_at"), items_str, o.get("total"),
                    o.get("notes"), o.get("status"), o.get("customer_name"), o.get("customer_phone")])
    return Response(content=buf.getvalue(), media_type="text/csv",
                    headers={"Content-Disposition": "attachment; filename=orders.csv"})


# ---------------------------------------------------------------------------
# Admin password change
# ---------------------------------------------------------------------------
@api_router.post("/admin/change-password")
async def change_password(data: Dict[str, Any], _: str = Depends(require_admin)):
    current = data.get("current", "")
    new = data.get("new", "")
    # Mirror admin_login: DB override with env fallback
    stored = await db.settings.find_one({"id": "admin_auth"}, {"_id": 0})
    expected = (stored or {}).get("password") or ADMIN_PASSWORD
    if current != expected:
        raise HTTPException(401, "Current password wrong")
    if not new or len(new) < 4:
        raise HTTPException(400, "New password too short")
    await db.settings.update_one({"id": "admin_auth"}, {"$set": {"id": "admin_auth", "password": new}}, upsert=True)
    return {"ok": True}


# ---------------------------------------------------------------------------
# Orders (log WhatsApp orders)
# ---------------------------------------------------------------------------
@api_router.post("/orders")
async def create_order(data: Order):
    doc = data.model_dump()
    await db.orders.insert_one(doc)
    # increment orders_count
    for item in doc["items"]:
        await db.products.update_one(
            {"id": item["product_id"]},
            {"$inc": {"orders_count": item.get("quantity", 1)}},
        )
    return await clean(doc)


@api_router.get("/admin/orders")
async def list_orders(_: str = Depends(require_admin), limit: int = 200):
    docs = await db.orders.find({}, {"_id": 0}).sort("created_at", -1).to_list(limit)
    return docs


@api_router.put("/admin/orders/{oid}")
async def update_order(oid: str, data: Dict[str, Any], _: str = Depends(require_admin)):
    data.pop("id", None)
    await db.orders.update_one({"id": oid}, {"$set": data})
    doc = await db.orders.find_one({"id": oid}, {"_id": 0})
    return doc


# ---------------------------------------------------------------------------
# Reviews
# ---------------------------------------------------------------------------
@api_router.get("/reviews")
async def list_reviews():
    docs = await db.reviews.find({"approved": True}, {"_id": 0}).sort("created_at", -1).to_list(50)
    return docs


@api_router.post("/admin/reviews")
async def create_review(data: Review, _: str = Depends(require_admin)):
    doc = data.model_dump()
    await db.reviews.insert_one(doc)
    return await clean(doc)


@api_router.delete("/admin/reviews/{rid}")
async def delete_review(rid: str, _: str = Depends(require_admin)):
    await db.reviews.delete_one({"id": rid})
    return {"ok": True}


# ---------------------------------------------------------------------------
# Settings
# ---------------------------------------------------------------------------
@api_router.get("/settings")
async def get_settings():
    doc = await db.settings.find_one({"id": "settings"}, {"_id": 0})
    defaults = Settings().model_dump()
    if not doc:
        to_insert = dict(defaults)
        await db.settings.insert_one(to_insert)
        return defaults
    # merge defaults so newly added fields are always present
    return {**defaults, **doc}


@api_router.put("/admin/settings")
async def update_settings(data: Dict[str, Any], _: str = Depends(require_admin)):
    data["updated_at"] = now_iso()
    await db.settings.update_one({"id": "settings"}, {"$set": data}, upsert=True)
    doc = await db.settings.find_one({"id": "settings"}, {"_id": 0})
    return doc


# ---------------------------------------------------------------------------
# Analytics
# ---------------------------------------------------------------------------
@api_router.post("/track/visit")
async def track_visit(data: Dict[str, Any]):
    doc = {
        "id": new_id(),
        "page": data.get("page", "/"),
        "language": data.get("language", "tr"),
        "created_at": now_iso(),
    }
    await db.visits.insert_one(doc)
    return {"ok": True}


@api_router.get("/admin/analytics")
async def analytics(_: str = Depends(require_admin)):
    total_products = await db.products.count_documents({})
    total_orders = await db.orders.count_documents({})
    total_visits = await db.visits.count_documents({})
    total_reviews = await db.reviews.count_documents({"approved": True})

    # revenue
    revenue_pipeline = [{"$group": {"_id": None, "revenue": {"$sum": "$total"}}}]
    rev_cur = db.orders.aggregate(revenue_pipeline)
    revenue = 0.0
    async for r in rev_cur:
        revenue = r.get("revenue", 0)

    # top viewed
    top_viewed = await db.products.find({}, {"_id": 0, "id": 1, "name": 1, "views": 1, "image": 1}).sort("views", -1).limit(5).to_list(5)
    top_ordered = await db.products.find({}, {"_id": 0, "id": 1, "name": 1, "orders_count": 1, "image": 1}).sort("orders_count", -1).limit(5).to_list(5)

    # visits per day (last 7)
    since = (datetime.now(timezone.utc) - timedelta(days=7)).isoformat()
    recent_visits = await db.visits.find({"created_at": {"$gte": since}}, {"_id": 0}).to_list(5000)
    by_day: Dict[str, int] = {}
    for v in recent_visits:
        day = v["created_at"][:10]
        by_day[day] = by_day.get(day, 0) + 1

    return {
        "total_products": total_products,
        "total_orders": total_orders,
        "total_visits": total_visits,
        "total_reviews": total_reviews,
        "revenue": revenue,
        "top_viewed": top_viewed,
        "top_ordered": top_ordered,
        "visits_by_day": [{"day": d, "count": c} for d, c in sorted(by_day.items())],
    }


# ---------------------------------------------------------------------------
# Auth endpoints
# ---------------------------------------------------------------------------
@api_router.post("/admin/login")
async def admin_login(req: LoginRequest):
    # Check DB-stored password first, fallback to env
    stored = await db.settings.find_one({"id": "admin_auth"}, {"_id": 0})
    expected = (stored or {}).get("password") or ADMIN_PASSWORD
    if req.password != expected:
        raise HTTPException(status_code=401, detail="Invalid password")
    return {"token": create_token("admin"), "expires_in_days": 7}


@api_router.get("/admin/verify")
async def verify(_: str = Depends(require_admin)):
    return {"ok": True}


# ---------------------------------------------------------------------------
# Health / root
# ---------------------------------------------------------------------------
@api_router.get("/")
async def root():
    return {"message": "ÇAY KARAK CAFE API", "status": "healthy"}


# ---------------------------------------------------------------------------
# Seed data
# ---------------------------------------------------------------------------
SEED_CATEGORIES = [
    {
        "slug": "hot-drinks",
        "name": {"en": "Hot Drinks", "tr": "Sıcak İçecekler", "ar": "المشروبات الساخنة"},
        "description": {"en": "Aromatic teas and traditional coffees", "tr": "Aromatik çaylar ve geleneksel kahveler", "ar": "شاي عطري وقهوة تقليدية"},
        "image": "https://images.pexels.com/photos/9781945/pexels-photo-9781945.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
        "order": 1,
    },
    {
        "slug": "chapati",
        "name": {"en": "Chapati", "tr": "Chapati", "ar": "تشباتي"},
        "description": {"en": "Freshly baked chapati wraps", "tr": "Taze pişmiş chapati", "ar": "خبز التشباتي الطازج"},
        "image": "https://images.pexels.com/photos/17200361/pexels-photo-17200361.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
        "order": 2,
    },
    {
        "slug": "yemeni",
        "name": {"en": "Yemeni Dishes", "tr": "Yemen Yemekleri", "ar": "الأطباق اليمنية"},
        "description": {"en": "Authentic Yemeni specialties", "tr": "Otantik Yemen lezzetleri", "ar": "تخصصات يمنية أصيلة"},
        "image": "https://images.unsplash.com/photo-1639664342827-2d68822c55c9?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjY2NjV8MHwxfHNlYXJjaHwzfHx5ZW1lbmklMjBmb29kJTIwdHJhZGl0aW9uYWwlMjBwbGF0ZXxlbnwwfHx8fDE3ODQ4NjU1MDl8MA&ixlib=rb-4.1.0&q=85",
        "order": 3,
    },
    {
        "slug": "cold-drinks",
        "name": {"en": "Cold Drinks", "tr": "Soğuk İçecekler", "ar": "المشروبات الباردة"},
        "description": {"en": "Refreshing juices and cold specialties", "tr": "Ferahlatıcı meyve suları ve soğuk özel içecekler", "ar": "عصائر منعشة ومشروبات باردة"},
        "image": "https://images.unsplash.com/photo-1651993690908-c74df3c39d5b?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA3MDR8MHwxfHNlYXJjaHwxfHxjb2xkJTIwc3VtbWVyJTIwZHJpbmslMjBoaWJpc2N1cyUyMGRhcmslMjBiYWNrZ3JvdW5kfGVufDB8fHx8MTc4NDg2NTUwOXww&ixlib=rb-4.1.0&q=85",
        "order": 4,
    },
]

# products keyed to slugs
SEED_PRODUCTS = [
    # Hot drinks
    ("hot-drinks", {"en": "Karak Tea", "tr": "Karak Çayı", "ar": "شاي كرك"}, 55, ["bestseller", "featured"], "https://images.pexels.com/photos/9781945/pexels-photo-9781945.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", {"en": "Signature spiced milk tea", "tr": "İmza baharatlı sütlü çay", "ar": "شاي الحليب الموقع بالتوابل"}),
    ("hot-drinks", {"en": "Large Karak", "tr": "Büyük Karak", "ar": "كرك كبير"}, 75, ["bestseller"], "https://images.pexels.com/photos/1793035/pexels-photo-1793035.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", {"en": "Large size of our signature Karak", "tr": "İmza Karak'ımızın büyük boyu", "ar": "الحجم الكبير من كركنا الموقع"}),
    ("hot-drinks", {"en": "Red Tea", "tr": "Kırmızı Çay", "ar": "شاي أحمر"}, 45, [], "https://images.pexels.com/photos/1417945/pexels-photo-1417945.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", {"en": "Classic black tea", "tr": "Klasik siyah çay", "ar": "شاي أسود كلاسيكي"}),
    ("hot-drinks", {"en": "Turkish Coffee", "tr": "Türk Kahvesi", "ar": "قهوة تركية"}, 85, ["featured"], "https://images.pexels.com/photos/1695052/pexels-photo-1695052.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", {"en": "Traditional Turkish coffee", "tr": "Geleneksel Türk kahvesi", "ar": "قهوة تركية تقليدية"}),

    # Chapati
    ("chapati", {"en": "Cheese", "tr": "Peynirli", "ar": "جبنة"}, 170, [], "https://images.unsplash.com/photo-1626074353765-517a681e40be?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w0MTEwOTd8MHwxfHNlYXJjaHwxfHxjaGVlc2UlMjBmbGF0YnJlYWR8ZW58MHx8fHwxNjkwMTk5OTA5fDA&ixlib=rb-4.0.3&q=80&w=800", {"en": "Chapati filled with melted cheese", "tr": "Erimiş peynirle doldurulmuş chapati", "ar": "تشباتي محشو بالجبنة الذائبة"}),
    ("chapati", {"en": "Cheese & Honey", "tr": "Peynir & Bal", "ar": "جبنة وعسل"}, 200, ["new"], "https://images.pexels.com/photos/17200361/pexels-photo-17200361.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", {"en": "Sweet and savory combination", "tr": "Tatlı ve tuzlu kombinasyon", "ar": "مزيج حلو ومالح"}),
    ("chapati", {"en": "Chicken", "tr": "Tavuklu", "ar": "دجاج"}, 200, ["bestseller"], "https://images.pexels.com/photos/17200361/pexels-photo-17200361.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", {"en": "Grilled chicken chapati", "tr": "Izgara tavuklu chapati", "ar": "تشباتي بالدجاج المشوي"}),
    ("chapati", {"en": "Egg & Cheese", "tr": "Yumurta & Peynir", "ar": "بيض وجبنة"}, 170, [], "https://images.pexels.com/photos/2725744/pexels-photo-2725744.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", {"en": "Breakfast classic", "tr": "Kahvaltı klasiği", "ar": "كلاسيكية الفطور"}),
    ("chapati", {"en": "Oman & Chips", "tr": "Oman & Cips", "ar": "عمان وشيبس"}, 175, [], "https://images.pexels.com/photos/1583884/pexels-photo-1583884.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", {"en": "Omani style with fries", "tr": "Patates kızartmasıyla Oman stili", "ar": "على الطريقة العمانية مع البطاطس"}),
    ("chapati", {"en": "Shakshuka", "tr": "Şakşuka", "ar": "شكشوكة"}, 185, ["hot"], "https://images.pexels.com/photos/6294248/pexels-photo-6294248.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", {"en": "Egg tomato shakshuka wrap", "tr": "Yumurta ve domatesli şakşuka", "ar": "شكشوكة البيض والطماطم"}),
    ("chapati", {"en": "Shish Tawook", "tr": "Şiş Tavuk", "ar": "شيش طاووق"}, 200, ["featured"], "https://images.pexels.com/photos/2059151/pexels-photo-2059151.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", {"en": "Marinated grilled chicken skewers", "tr": "Marine edilmiş ızgara tavuk şiş", "ar": "شيش دجاج متبل مشوي"}),
    ("chapati", {"en": "Mix", "tr": "Karışık", "ar": "ميكس"}, 220, ["bestseller", "offer"], "https://images.pexels.com/photos/17200361/pexels-photo-17200361.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", {"en": "House mix of all flavors", "tr": "Tüm lezzetlerin ev karışımı", "ar": "خلطة البيت من كل النكهات"}),

    # Yemeni
    ("yemeni", {"en": "Liver", "tr": "Ciğer", "ar": "كبدة"}, 350, ["hot"], "https://images.pexels.com/photos/2338407/pexels-photo-2338407.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", {"en": "Yemeni style liver dish", "tr": "Yemen usulü ciğer", "ar": "كبدة على الطريقة اليمنية"}),
    ("yemeni", {"en": "Mufaqqal", "tr": "Mufakkal", "ar": "مفقل"}, 400, ["featured", "bestseller"], "https://images.unsplash.com/photo-1639664342827-2d68822c55c9?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjY2NjV8MHwxfHNlYXJjaHwzfHx5ZW1lbmklMjBmb29kJTIwdHJhZGl0aW9uYWwlMjBwbGF0ZXxlbnwwfHx8fDE3ODQ4NjU1MDl8MA&ixlib=rb-4.1.0&q=85", {"en": "Traditional Yemeni Mufaqqal", "tr": "Geleneksel Yemen Mufakkal", "ar": "المفقل اليمني التقليدي"}),
    ("yemeni", {"en": "Foul", "tr": "Fasulye", "ar": "فول"}, 250, [], "https://images.pexels.com/photos/6248706/pexels-photo-6248706.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", {"en": "Stewed fava beans", "tr": "Bakla yahnisi", "ar": "فول مدمس"}),
    ("yemeni", {"en": "Ma'soub", "tr": "Ma'soub", "ar": "معصوب"}, 250, [], "https://images.pexels.com/photos/6294248/pexels-photo-6294248.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", {"en": "Sweet Yemeni banana bread pudding", "tr": "Tatlı Yemen muzlu ekmek tatlısı", "ar": "معصوب الموز اليمني الحلو"}),
    ("yemeni", {"en": "Areeka", "tr": "Areeka", "ar": "عريكة"}, 250, ["new"], "https://images.pexels.com/photos/8880252/pexels-photo-8880252.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", {"en": "Yemeni date and bread dessert", "tr": "Yemen hurmalı ekmek tatlısı", "ar": "حلوى العريكة اليمنية"}),

    # Cold drinks
    ("cold-drinks", {"en": "Watermelon Juice", "tr": "Karpuz Suyu", "ar": "عصير بطيخ"}, 130, ["featured"], "https://images.pexels.com/photos/2109099/pexels-photo-2109099.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", {"en": "Freshly squeezed watermelon juice", "tr": "Taze sıkılmış karpuz suyu", "ar": "عصير بطيخ طازج"}),
    ("cold-drinks", {"en": "Lemon Mint", "tr": "Limon Nane", "ar": "ليمون بالنعناع"}, 130, ["bestseller"], "https://images.pexels.com/photos/1435741/pexels-photo-1435741.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", {"en": "Refreshing lemon mint drink", "tr": "Ferahlatıcı limonlu naneli içecek", "ar": "مشروب ليمون ونعناع منعش"}),
    ("cold-drinks", {"en": "Cold Karak", "tr": "Soğuk Karak", "ar": "كرك بارد"}, 110, ["new"], "https://images.pexels.com/photos/302896/pexels-photo-302896.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", {"en": "Iced version of our signature Karak", "tr": "İmza Karak'ımızın buzlu versiyonu", "ar": "الإصدار المثلج من كركنا الموقع"}),
    ("cold-drinks", {"en": "Hibiscus", "tr": "Hibiskus", "ar": "كركديه"}, 120, [], "https://images.unsplash.com/photo-1651993690908-c74df3c39d5b?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA3MDR8MHwxfHNlYXJjaHwxfHxjb2xkJTIwc3VtbWVyJTIwZHJpbmslMjBoaWJpc2N1cyUyMGRhcmslMjBiYWNrZ3JvdW5kfGVufDB8fHx8MTc4NDg2NTUwOXww&ixlib=rb-4.1.0&q=85", {"en": "Cold hibiscus tea", "tr": "Soğuk hibiskus çayı", "ar": "شاي الكركديه البارد"}),
    ("cold-drinks", {"en": "Ji Juice", "tr": "Ji Suyu", "ar": "عصير جي"}, 150, ["hot"], "https://images.pexels.com/photos/1337824/pexels-photo-1337824.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", {"en": "Special house juice blend", "tr": "Özel ev meyve suyu karışımı", "ar": "خلطة عصير البيت الخاصة"}),
    ("cold-drinks", {"en": "Sobia", "tr": "Sobia", "ar": "سوبيا"}, 110, [], "https://images.pexels.com/photos/775031/pexels-photo-775031.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", {"en": "Traditional creamy drink", "tr": "Geleneksel kremalı içecek", "ar": "مشروب سوبيا التقليدي الكريمي"}),
    ("cold-drinks", {"en": "Red Sobia", "tr": "Kırmızı Sobia", "ar": "سوبيا حمراء"}, 120, ["offer"], "https://images.pexels.com/photos/1233319/pexels-photo-1233319.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", {"en": "Red Sobia with rose", "tr": "Güllü kırmızı sobia", "ar": "سوبيا حمراء بالورد"}),
]

SEED_REVIEWS = [
    {"name": "Ahmed Al-Hakim", "rating": 5, "comment": {"en": "Best Karak in the city! Authentic taste that reminds me of home.", "tr": "Şehirdeki en iyi Karak! Evi hatırlatan otantik lezzet.", "ar": "أفضل شاي كرك في المدينة! طعم أصيل يذكرني بوطني."}},
    {"name": "Fatma Yılmaz", "rating": 5, "comment": {"en": "Amazing Yemeni food, warm ambiance and friendly staff.", "tr": "Muhteşem Yemen yemekleri, sıcak ortam ve güler yüzlü personel.", "ar": "طعام يمني رائع وأجواء دافئة وطاقم ودود."}},
    {"name": "Omar Hassan", "rating": 5, "comment": {"en": "Chapati is heavenly. A must-visit place for foodies.", "tr": "Chapati muhteşem. Yemek severler için mutlaka gidilmeli.", "ar": "التشباتي رائع. مكان يستحق الزيارة لعشاق الطعام."}},
]


@app.on_event("startup")
async def seed_startup():
    if await db.categories.count_documents({}) == 0:
        cats: List[dict] = []
        cat_map: Dict[str, str] = {}
        for c in SEED_CATEGORIES:
            obj = Category(**c).model_dump()
            cats.append(obj)
            cat_map[c["slug"]] = obj["id"]
        await db.categories.insert_many(cats)

        prods = []
        for slug, name, price, badges, image, description in SEED_PRODUCTS:
            p = Product(
                category_id=cat_map[slug],
                name=name,
                description=description,
                price=price,
                image=image,
                gallery=[image],
                badges=badges,
            ).model_dump()
            prods.append(p)
        if prods:
            await db.products.insert_many(prods)
        logger.info("Seeded %d categories, %d products", len(cats), len(prods))

    if await db.reviews.count_documents({}) == 0:
        for r in SEED_REVIEWS:
            await db.reviews.insert_one(Review(**r).model_dump())

    if await db.settings.count_documents({}) == 0:
        s = Settings(
            hero_image="https://images.unsplash.com/photo-1709548145082-04d0cde481d4?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBjYWZlJTIwaW50ZXJpb3IlMjBkYXJrJTIwd2FybXxlbnwwfHx8fDE3ODQ4NjU0OTZ8MA&ixlib=rb-4.1.0&q=85",
            whatsapp_number=WHATSAPP_NUMBER,
            phone="+90 543 107 50 20",
            email="info@caykarak.com",
            address={
                "en": "Istanbul, Türkiye",
                "tr": "İstanbul, Türkiye",
                "ar": "إسطنبول، تركيا",
            },
            google_maps_url="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d24089.02!2d28.9784!3d41.0082!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2sIstanbul!5e0!3m2!1sen!2str",
            working_hours={
                "en": "Every day 08:00 – 02:00",
                "tr": "Her gün 08:00 – 02:00",
                "ar": "يوميا ٠٨:٠٠ – ٠٢:٠٠",
            },
            instagram="https://instagram.com/caykarak",
            about={
                "en": "A luxury Yemeni tea house serving traditional Karak, chapati, and authentic Yemeni dishes with modern elegance.",
                "tr": "Geleneksel Karak, chapati ve otantik Yemen yemeklerini modern zarafetle sunan lüks bir Yemen çayhanesi.",
                "ar": "بيت شاي يمني فاخر يقدم شاي الكرك التقليدي والتشباتي والأطباق اليمنية الأصيلة بأناقة عصرية.",
            },
        ).model_dump()
        await db.settings.insert_one(s)


# ---------------------------------------------------------------------------
# Mount
# ---------------------------------------------------------------------------
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
