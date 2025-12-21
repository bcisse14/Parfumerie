#!/usr/bin/env python3
import json
import os
import random
import time
import urllib.request
import urllib.error


def http_json(method: str, url: str, payload: dict | None = None, headers: dict | None = None, timeout: float = 15.0):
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
            if not body:
                return resp.status, None
            return resp.status, json.loads(body)
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8")
        try:
            parsed = json.loads(body) if body else None
        except json.JSONDecodeError:
            parsed = body
        return e.code, parsed


def main() -> int:
    api_base = os.environ.get("API_BASE", "http://localhost:8080")
    admin_email = os.environ.get("ADMIN_EMAIL", "cbafode14@gmail.com")
    admin_password = os.environ.get("ADMIN_PASSWORD", "root")
    count = int(os.environ.get("COUNT", "6"))
    run_tag = os.environ.get("RUN_TAG") or str(int(time.time()))[-6:]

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

    rnd = random.Random(run_tag)
    brands = ["Aurore", "Nocturne", "Éclat", "Sillage", "Essence", "Velours"]
    families = ["Floral", "Boisé", "Ambré", "Hespéridé", "Fruité", "Oriental"]
    genders = ["Homme", "Femme", "Mixte"]

    created = 0
    for i in range(1, count + 1):
        brand = rnd.choice(brands)
        family = rnd.choice(families)
        gender = rnd.choice(genders)

        base_price_cents = rnd.randrange(6000, 14000, 100)

        perfume_payload = {
            "name": f"Test Promo Taille {run_tag} #{i:02d}",
            "brand": brand,
            "description": "Parfum de test: promo uniquement sur la taille 50ML.",
            "priceCents": base_price_cents,
            "salePriceCents": None,
            "discountPercent": None,
            "stockQuantity": 0,
            "imageUrls": [],
            "scentFamily": family,
            "gender": gender,
            "topNotes": [],
            "heartNotes": [],
            "baseNotes": [],
            "teneur": None,
            "isOnSale": False,
        }

        status, body = http_json(
            "POST",
            f"{api_base}/api/perfumes",
            perfume_payload,
            headers=headers,
            timeout=15,
        )
        if status not in (200, 201) or not isinstance(body, dict) or "id" not in body:
            print("Create perfume failed:", status, body)
            return 2

        perfume_id = body["id"]

        price_50 = max(2000, base_price_cents - rnd.randrange(500, 2500, 100))
        discount_50 = rnd.choice([10, 15, 20, 25, 30])
        variant_50 = {
            "volumeMl": 50,
            "priceCents": price_50,
            "discountPercent": discount_50,
            "salePriceCents": None,
            "stockQuantity": rnd.randrange(5, 40),
        }

        price_100 = price_50 + rnd.randrange(2000, 5000, 100)
        variant_100 = {
            "volumeMl": 100,
            "priceCents": price_100,
            "discountPercent": None,
            "salePriceCents": None,
            "stockQuantity": rnd.randrange(5, 40),
        }

        for variant_payload in (variant_50, variant_100):
            v_status, v_body = http_json(
                "POST",
                f"{api_base}/api/perfumes/{perfume_id}/variants",
                variant_payload,
                headers=headers,
                timeout=15,
            )
            if v_status not in (200, 201):
                print("Create variant failed:", v_status, v_body)
                return 3

        created += 1
        print(f"Created {created}/{count}: {brand} — {perfume_id}")

    print(f"DONE created={created} perfumes with 50ML promo variants")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
