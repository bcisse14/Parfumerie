#!/usr/bin/env python3
import json
import os
import random
import sys
import time
import base64
import urllib.request
import urllib.error


def normalize_image_url(url: str) -> str:
    # Brave image proxy URLs often return empty bodies (content-length: 0).
    # They embed the real URL as base64 after the `g:ce/` segment.
    try:
        marker = "/g:ce/"
        if url.startswith("https://imgs.search.brave.com/") and marker in url:
            encoded = url.split(marker, 1)[1]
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
    count = int(os.environ.get("COUNT", "100"))
    run_tag = os.environ.get("RUN_TAG") or str(int(time.time()))[-6:]

    # Image URLs provided by the user (cycled when creating items).
    images = [
        "https://imgs.search.brave.com/hZypJjcMTg6AyEfipiLpwL7JbueMkM5bdinHDVbi9oE/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly93d3cuYXZlbnVlLWRlcy1wYXJmdW1zLmZyLzk1MTcxLWhvbWVfZGVmYXVsdC9saWJyZS1lYXUtZGUtcGFyZnVtLmpwZw",
        "https://imgs.search.brave.com/Bnipy2UT2ZLmkm0MHYNQKai-g4bIT7U79mN75z-XqhA/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly9pbWFnZXMucGV4ZWxzLmNvbS9waG90b3MvMTY1MzA4NS9wZXhlbHMtcGhvdG8tMTY1MzA4NS5qcGVnP2F1dG89Y29tcHJlc3MmY3M9dGlueXNyZ2ImZHByPTEmdz01MDA",
        "https://imgs.search.brave.com/-xwVfQ9mjEWhV6VAy7PbTp2VmBvk-MLthAC25a-PUfI/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly9tZWRpYS5pc3RvY2twaG90by5jb20vaWQvMTQ3NTAzMDczL2ZyL3Bob3RvL3BhcmZ1bS5qcGc_cz02MTJ4NjEyJnc9MCZrPTIwJmM9aFNBZERlbXRYenI2TUJxd19nN3ozTnRJVTlnNFc4LXZYM00yTjY5c2VCVT0",
        "https://imgs.search.brave.com/G_GoRkc4LKtfNhEehKZN8RNqkAoKIuKQY_FG2dZgKRU/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly9tZWRpYS5pc3RvY2twaG90by5jb20vaWQvODYwODAxMzgyL2ZyL3Bob3RvL3BhcmZ1bS0lQzMlQTAtdmFwb3Jpc2VyLXN1ci1mb25kLXZpb2xldC5qcGc_cz02MTJ4NjEyJnc9MCZrPTIwJmM9VGVLR3VVYU43ZVRsRExtQ2x6Z3JPUzdxVzVpT3Z3OVZ3dWZId1lUX2Eyaz0",
        "https://imgs.search.brave.com/5L1htIkZy7OgdkdArtgGwoxL5UewJvRaxIPwWXUgGs4/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly93d3cucGFyZnVtZXJpZS1lbi1saWduZS5jb20vNTg4MzQtaG9tZV9kZWZhdWx0L21pdXRpbmUuanBn",
        "https://imgs.search.brave.com/lW1S_C8fttBeaTPdTt7oCPjdCImDXEvU4nPDncwgjH4/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly9pbWcuZnJlZXBpay5jb20vcGhvdG9zLWdyYXR1aXRlL2ZsYWNvbi12ZXJyZS1wYXJmdW0tZmVtaW5pbi1wb3VkcmUtdGV4dHVyZWVfNTM4NzYtOTU5MzkuanBnP3NlbXQ9YWlzX2h5YnJpZCZ3PTc0MCZxPTgw",
        "https://imgs.search.brave.com/hndoB-9Lu7dnRC_nkHW4aquAkpUPBPXk5B775lK3Qdc/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly9pbWFnZXMudW5zcGxhc2guY29tL3Bob3RvLTE1ODUyMTgzMzQ0NTAtYWZjZjkyOWRhMzZlP2ZtPWpwZyZxPTYwJnc9MzAwMCZpeGxpYj1yYi00LjEuMCZpeGlkPU0zd3hNakEzZkRCOE1IeHpaV0Z5WTJoOE0zeDhZbTkxZEdWcGJHeGxKVEl3WkdVbE1qQndZWEptZFcxOFpXNThNSHg4TUh4OGZEQT0",
        "https://imgs.search.brave.com/LVjAiKhJQJLgXpp56jMTLuL3fySJgZ4ye0WlqrXxMls/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly93d3cuZ3VlcmxhaW4uY29tL2R3L2ltYWdlL3YyL0JEQ1pfUFJEL29uL2RlbWFuZHdhcmUuc3RhdGljLy0vU2l0ZXMtR1NBX21hc3Rlcl9jYXRhbG9nL2RlZmF1bHQvZHc5ZTFjZTdiMy8wMS1Qcm9kdWN0c1ZpZXdlci9QMDE0OTIzL1AwMTQ5MjNfRzAxNDkyM19FMDFfaGktcmVzLmpwZz9zdz02NTUmc2g9NjU1JnNmcm09cG5n",
        "https://imgs.search.brave.com/vpVplN7QFgA6Pd1HASiMVL1oWKTzB-D_jk9aJRN0v0A/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly93d3cuZ3VlcmxhaW4uY29tL2R3L2ltYWdlL3YyL0JEQ1pfUFJEL29uL2RlbWFuZHdhcmUuc3RhdGljLy0vU2l0ZXMtR1NBX21hc3Rlcl9jYXRhbG9nL2RlZmF1bHQvZHc3OGE2YmNlNi9wcmltYXJ5X3BhY2tzaG90XzMvMjAyNS9GUkFHUkFOQ0UvQSZNL0FNLUNVSVJfUFJJTUFSWS1WSVNVQUxfUERQLmpwZz9zdz02NTUmc2g9NjU1JnNmcm09anBn",
        "https://imgs.search.brave.com/2F8rXhM75Oz0fIghnadKafxpMnraONznuM93BfikMso/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly93d3cuYmVhdXR5c3VjY2Vzcy5mci9tZWRpYS9jYXRhbG9nL3Byb2R1Y3QvY2FjaGUvNGZlYTA3ZTI3N2M4MmFiNGJlN2Q3NTlkY2Y1NjFjMzIvMy82LzM2MTQyNzM3NjAxNjQtem9vbS53ZWJw",
        "https://imgs.search.brave.com/jCL27RiewUbJ2h6Jdu8us87IV6eNSaZErrQqQMkVELo/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly9tZWRpYS1jZG4ucHJpbnRlbXBzLmNvbS9pbWFnZS8xOS8yLzU0MDQxOTIucG5nP2ZpdD1ib3VuZHMmYmctY29sb3I9RjhGOEY4JndpZHRoPTQwMyZoZWlnaHQ9NTUzJmNhbnZhcz00MDMtNTUz",
    ]

    images = [normalize_image_url(u) for u in images]

    brands = ["Aurore", "Nocturne", "Éclat", "Sillage", "Essence", "Velours", "Ombre", "Nectar"]
    families = ["Floral", "Boisé", "Ambré", "Hespéridé", "Fruité", "Oriental"]
    genders = ["Homme", "Femme", "Mixte"]
    notes = ["Bergamote", "Jasmin", "Vanille", "Cèdre", "Musc", "Ambre", "Patchouli", "Lavande", "Rose", "Santal"]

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

    def make_payload(i: int) -> dict:
        rnd = random.Random(i * 1337)
        brand = rnd.choice(brands)
        family = rnd.choice(families)
        gender = rnd.choice(genders)

        return {
            "name": f"Collection {brand} {run_tag} #{i:03d}",
            "brand": brand,
            "description": f"Parfum de test {run_tag} #{i:03d}.",
            "priceCents": rnd.randrange(4500, 25000, 100),
            "stockQuantity": rnd.randrange(0, 80),
            "imageUrls": [images[(i - 1) % len(images)]],
            "scentFamily": family,
            "gender": gender,
            "topNotes": [{"name": rnd.choice(notes), "percentage": 30}],
            "heartNotes": [{"name": rnd.choice(notes), "percentage": 40}],
            "baseNotes": [{"name": rnd.choice(notes), "percentage": 30}],
            "teneur": rnd.choice([0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5]),
            "isOnSale": (i % 4 == 0),  # ~25%
        }

    created = 0
    for i in range(1, count + 1):
        status, body = http_json(
            "POST",
            f"{api_base}/api/perfumes",
            make_payload(i),
            headers=headers,
            timeout=15,
        )
        if status not in (200, 201):
            print("Create failed:", i, "status", status)
            print("Response:", body)
            return 2
        created += 1
        if i % 20 == 0:
            print(f"Created {i}/{count}")

    total_status, total_body = http_json("GET", f"{api_base}/api/perfumes", timeout=30)
    sale_status, sale_body = http_json("GET", f"{api_base}/api/perfumes?isOnSale=1", timeout=30)

    total = len(total_body) if isinstance(total_body, list) else "?"
    sale = len(sale_body) if isinstance(sale_body, list) else "?"
    print(f"DONE created={created} TOTAL={total} ON_SALE={sale}")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
