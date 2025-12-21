#!/usr/bin/env python3
import base64
import json
import os
import urllib.error
import urllib.request


def http_json(method: str, url: str, payload: dict | None = None, headers: dict | None = None, timeout: float = 20.0):
    data = None
    if payload is not None:
        data = json.dumps(payload).encode("utf-8")

    req = urllib.request.Request(url, data=data, method=method)
    req.add_header("accept", "application/json")
    if payload is not None:
        req.add_header("content-type", "application/json")
    if headers:
        for key, value in headers.items():
            req.add_header(key, value)

    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            body = resp.read().decode("utf-8")
            return resp.status, (json.loads(body) if body else None)
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8")
        try:
            parsed = json.loads(body) if body else None
        except json.JSONDecodeError:
            parsed = body
        return e.code, parsed


def normalize_image_url(url: str) -> str:
    marker = "/g:ce/"
    if not (isinstance(url, str) and url.startswith("https://imgs.search.brave.com/") and marker in url):
        return url

    try:
        encoded = url.split(marker, 1)[1]
        # Brave sometimes uses urlsafe base64 and sometimes standard base64; handle both.
        padded = encoded + "=" * (-len(encoded) % 4)
        try:
            raw = base64.urlsafe_b64decode(padded)
        except Exception:
            raw = base64.b64decode(padded)
        decoded = raw.decode("utf-8", errors="ignore").strip()
        if decoded.startswith("http://") or decoded.startswith("https://"):
            return decoded
    except Exception:
        return url

    return url


def main() -> int:
    api_base = os.environ.get("API_BASE", "http://localhost:8080")
    admin_email = os.environ.get("ADMIN_EMAIL", "cbafode14@gmail.com")
    admin_password = os.environ.get("ADMIN_PASSWORD", "root")

    login_status, login_body = http_json(
        "POST",
        f"{api_base}/api/login",
        {"email": admin_email, "password": admin_password},
        timeout=10,
    )
    if login_status != 200 or not isinstance(login_body, dict) or "token" not in login_body:
        print("Login failed:", login_status, login_body)
        return 1

    token = login_body["token"]
    headers = {"authorization": f"Bearer {token}"}

    status, perfumes = http_json("GET", f"{api_base}/api/perfumes", timeout=30)
    if status != 200 or not isinstance(perfumes, list):
        print("List failed:", status, perfumes)
        return 2

    updated = 0
    checked = 0

    for p in perfumes:
        checked += 1
        if not isinstance(p, dict):
            continue

        image_urls = p.get("imageUrls")
        if not isinstance(image_urls, list) or not image_urls:
            continue

        new_urls = [normalize_image_url(u) if isinstance(u, str) else u for u in image_urls]
        if new_urls == image_urls:
            continue

        perfume_id = p.get("id")
        if not isinstance(perfume_id, str) or not perfume_id:
            continue

        payload = {
            "name": p.get("name"),
            "brand": p.get("brand"),
            "description": p.get("description"),
            "priceCents": p.get("priceCents"),
            "stockQuantity": p.get("stockQuantity"),
            "imageUrls": new_urls,
            "scentFamily": p.get("scentFamily"),
            "gender": p.get("gender"),
            "topNotes": p.get("topNotes") or [],
            "heartNotes": p.get("heartNotes") or [],
            "baseNotes": p.get("baseNotes") or [],
            "teneur": p.get("teneur"),
            "isOnSale": p.get("isOnSale"),
        }

        put_status, put_body = http_json(
            "PUT",
            f"{api_base}/api/perfumes/{perfume_id}",
            payload,
            headers=headers,
            timeout=20,
        )

        if put_status not in (200, 204):
            print("Update failed:", perfume_id, put_status, put_body)
            return 3

        updated += 1
        if updated % 20 == 0:
            print(f"Updated {updated} perfumes...")

    print(f"DONE checked={checked} updated={updated}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
