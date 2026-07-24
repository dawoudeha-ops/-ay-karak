"""Iteration 2 tests: images, CSV, reorder, visibility, password, extended settings."""
import io
import os
import pytest
import requests

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://premium-karak.preview.emergentagent.com').rstrip('/')
ADMIN_PASSWORD = "D1234dd"


@pytest.fixture(scope="session")
def token():
    r = requests.post(f"{BASE_URL}/api/admin/login", json={"password": ADMIN_PASSWORD})
    assert r.status_code == 200, r.text
    return r.json()["token"]


@pytest.fixture(scope="session")
def auth(token):
    return {"Authorization": f"Bearer {token}"}


# -------- Image upload / list / get / delete --------
class TestImages:
    def test_upload_requires_auth(self):
        files = {"file": ("x.png", b"\x89PNG\r\n\x1a\nfake", "image/png")}
        r = requests.post(f"{BASE_URL}/api/admin/upload", files=files)
        assert r.status_code == 401

    def test_upload_get_list_delete(self, auth):
        # Create a tiny fake PNG (1x1)
        png = bytes.fromhex(
            "89504E470D0A1A0A0000000D49484452000000010000000108060000001F15C4"
            "890000000A49444154789C6300010000000500010D0A2DB40000000049454E44AE426082"
        )
        files = {"file": ("t.png", png, "image/png")}
        r = requests.post(f"{BASE_URL}/api/admin/upload", files=files, headers=auth)
        assert r.status_code == 200, r.text
        j = r.json()
        assert "id" in j and j["url"] == f"/api/images/{j['id']}"
        img_id = j["id"]

        # GET image bytes
        r2 = requests.get(f"{BASE_URL}/api/images/{img_id}")
        assert r2.status_code == 200
        assert r2.headers["content-type"].startswith("image/")
        assert r2.content == png

        # LIST
        r3 = requests.get(f"{BASE_URL}/api/admin/images", headers=auth)
        assert r3.status_code == 200
        items = r3.json()
        assert any(i["id"] == img_id and i["url"].endswith(img_id) for i in items)

        # DELETE
        r4 = requests.delete(f"{BASE_URL}/api/admin/images/{img_id}", headers=auth)
        assert r4.status_code == 200
        r5 = requests.get(f"{BASE_URL}/api/images/{img_id}")
        assert r5.status_code == 404


# -------- Products reorder / bulk visibility --------
class TestProductOps:
    def test_reorder_and_visibility(self, auth):
        prods = requests.get(f"{BASE_URL}/api/products").json()
        assert len(prods) >= 3
        ids = [p["id"] for p in prods[:3]]
        reversed_ids = list(reversed(ids))

        r = requests.post(f"{BASE_URL}/api/admin/products/reorder",
                          json={"ids": reversed_ids}, headers=auth)
        assert r.status_code == 200

        # verify order fields
        for i, pid in enumerate(reversed_ids):
            p = requests.get(f"{BASE_URL}/api/products/{pid}").json()
            assert p["order"] == i, f"order mismatch for {pid}: got {p['order']}, expected {i}"

        # bulk visibility hide
        r2 = requests.post(f"{BASE_URL}/api/admin/products/bulk-visibility",
                           json={"ids": ids, "available": False}, headers=auth)
        assert r2.status_code == 200
        for pid in ids:
            p = requests.get(f"{BASE_URL}/api/products/{pid}").json()
            assert p["available"] is False

        # restore
        r3 = requests.post(f"{BASE_URL}/api/admin/products/bulk-visibility",
                           json={"ids": ids, "available": True}, headers=auth)
        assert r3.status_code == 200


# -------- CSV export / import --------
class TestCSV:
    def test_export_products_csv_auth_required(self):
        r = requests.get(f"{BASE_URL}/api/admin/export/products.csv")
        assert r.status_code == 401

    def test_export_products_csv(self, auth):
        r = requests.get(f"{BASE_URL}/api/admin/export/products.csv", headers=auth)
        assert r.status_code == 200
        assert "text/csv" in r.headers.get("content-type", "")
        body = r.text
        header = body.splitlines()[0]
        for col in ["id", "category_id", "name_en", "name_tr", "price", "badges", "available"]:
            assert col in header
        assert len(body.splitlines()) > 1  # has rows

    def test_export_orders_csv(self, auth):
        r = requests.get(f"{BASE_URL}/api/admin/export/orders.csv", headers=auth)
        assert r.status_code == 200
        assert "text/csv" in r.headers.get("content-type", "")
        body = r.text
        assert body and body.splitlines()[0].startswith("id,")

    def test_import_products_csv(self, auth):
        # Get existing product, tweak name via import
        prods = requests.get(f"{BASE_URL}/api/products").json()
        p = prods[0]
        pid = p["id"]
        original_name_en = p["name"]["en"]
        new_name_en = "TEST_IMPORT_" + original_name_en

        csv_text = (
            "id,category_id,name_en,name_tr,name_ar,description_en,description_tr,description_ar,"
            "price,currency,image,badges,available,order\n"
            f"{pid},{p['category_id']},{new_name_en},{p['name']['tr']},{p['name']['ar']},"
            f"desc,desc,desc,{p['price']},TRY,{p.get('image','')},"
            f"{'|'.join(p.get('badges',[]))},True,{p.get('order',0)}\n"
        )
        files = {"file": ("products.csv", csv_text.encode("utf-8"), "text/csv")}
        r = requests.post(f"{BASE_URL}/api/admin/import/products.csv", files=files, headers=auth)
        assert r.status_code == 200, r.text
        j = r.json()
        assert j["updated"] >= 1

        # Verify
        p2 = requests.get(f"{BASE_URL}/api/products/{pid}").json()
        assert p2["name"]["en"] == new_name_en

        # revert
        csv_revert = (
            "id,category_id,name_en,name_tr,name_ar,description_en,description_tr,description_ar,"
            "price,currency,image,badges,available,order\n"
            f"{pid},{p['category_id']},{original_name_en},{p['name']['tr']},{p['name']['ar']},"
            f"{p['description'].get('en','')},{p['description'].get('tr','')},{p['description'].get('ar','')},"
            f"{p['price']},TRY,{p.get('image','')},"
            f"{'|'.join(p.get('badges',[]))},True,{p.get('order',0)}\n"
        )
        files = {"file": ("products.csv", csv_revert.encode("utf-8"), "text/csv")}
        r2 = requests.post(f"{BASE_URL}/api/admin/import/products.csv", files=files, headers=auth)
        assert r2.status_code == 200


# -------- Settings extended fields --------
class TestSettings:
    def test_get_settings_has_extended_fields(self):
        s = requests.get(f"{BASE_URL}/api/settings").json()
        for f in ["color_primary", "font_display", "seo_title", "tiktok",
                  "facebook", "youtube", "copyright", "footer_note",
                  "background_image", "seo_og_image"]:
            assert f in s, f"missing field {f}"

    def test_put_settings_persists_color_and_seo(self, auth):
        original = requests.get(f"{BASE_URL}/api/settings").json()
        payload = {"color_primary": "#123456", "seo_title": "TEST_SEO_TITLE"}
        r = requests.put(f"{BASE_URL}/api/admin/settings", json=payload, headers=auth)
        assert r.status_code == 200
        s = requests.get(f"{BASE_URL}/api/settings").json()
        assert s["color_primary"] == "#123456"
        assert s["seo_title"] == "TEST_SEO_TITLE"

        # revert
        requests.put(f"{BASE_URL}/api/admin/settings",
                     json={"color_primary": original.get("color_primary", "#C5A059"),
                           "seo_title": original.get("seo_title", "")},
                     headers=auth)


# -------- Password change --------
class TestPassword:
    def test_change_and_revert_password(self, auth):
        new_pw = "TESTPW_9999"
        r = requests.post(f"{BASE_URL}/api/admin/change-password",
                          json={"current": ADMIN_PASSWORD, "new": new_pw}, headers=auth)
        assert r.status_code == 200

        # login with new works
        r2 = requests.post(f"{BASE_URL}/api/admin/login", json={"password": new_pw})
        assert r2.status_code == 200
        new_token = r2.json()["token"]

        # login with old fails
        r3 = requests.post(f"{BASE_URL}/api/admin/login", json={"password": ADMIN_PASSWORD})
        assert r3.status_code == 401

        # revert to original
        h = {"Authorization": f"Bearer {new_token}"}
        r4 = requests.post(f"{BASE_URL}/api/admin/change-password",
                           json={"current": new_pw, "new": ADMIN_PASSWORD}, headers=h)
        assert r4.status_code == 200

        # verify revert
        r5 = requests.post(f"{BASE_URL}/api/admin/login", json={"password": ADMIN_PASSWORD})
        assert r5.status_code == 200

    def test_change_password_short_rejected(self, auth):
        r = requests.post(f"{BASE_URL}/api/admin/change-password",
                          json={"current": ADMIN_PASSWORD, "new": "ab"}, headers=auth)
        assert r.status_code == 400

    def test_change_password_wrong_current(self, auth):
        r = requests.post(f"{BASE_URL}/api/admin/change-password",
                          json={"current": "wrong", "new": "abcd1234"}, headers=auth)
        assert r.status_code == 401
