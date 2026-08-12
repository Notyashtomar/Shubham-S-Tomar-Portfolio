"""Hard verification: ~3500ms duration, centering, phases, collisions."""
from __future__ import annotations

import json
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

URL = "http://127.0.0.1:5173/"
OUT = Path("preloader_verify_out")
OUT.mkdir(exist_ok=True)

# Sample points within the ~3.5s window
CHECK_AT = [900, 1700, 2500, 3200]


def rects_intersect(a: dict, b: dict, pad: float = 0.5) -> float:
    ax1, ay1 = a["x"] + pad, a["y"] + pad
    ax2, ay2 = a["x"] + a["width"] - pad, a["y"] + a["height"] - pad
    bx1, by1 = b["x"] + pad, b["y"] + pad
    bx2, by2 = b["x"] + b["width"] - pad, b["y"] + b["height"] - pad
    iw = max(0.0, min(ax2, bx2) - max(ax1, bx1))
    ih = max(0.0, min(ay2, by2) - max(ay1, by1))
    return iw * ih


def visible_box(el) -> dict | None:
    box = el.bounding_box()
    if not box or box["width"] < 2 or box["height"] < 2:
        return None
    opacity = el.evaluate(
        """(node) => {
          const s = getComputedStyle(node);
          return parseFloat(s.opacity || '0');
        }"""
    )
    if opacity < 0.15:
        return None
    text = el.evaluate("(node) => (node.textContent || '').trim()")
    return {**box, "opacity": opacity, "text": text}


def collect(page):
    name = page.locator(".preloader__name")
    name_on = name.count() and "is-on" in (name.get_attribute("class") or "")
    name_box = visible_box(name) if name_on else None

    tokens = []
    for el in page.locator(".preloader__token.is-on").all():
        b = visible_box(el)
        if b:
            tokens.append(b)

    floats = []
    for el in page.locator(".preloader__float.is-on").all():
        b = visible_box(el)
        if b:
            cls = el.get_attribute("class") or ""
            kind = "edu" if "preloader__float--edu" in cls else "float"
            b["kind"] = kind
            floats.append(b)

    inner = page.locator(".preloader__inner")
    inner_box = inner.bounding_box() if inner.count() else None

    return {
        "name": name_box,
        "tokens": tokens,
        "floats": floats,
        "inner": inner_box,
        "viewport": page.viewport_size,
    }


def collision_report(snap: dict) -> list[dict]:
    hits = []
    items = []
    if snap["name"]:
        items.append(("name", snap["name"]))
    for t in snap["tokens"]:
        items.append((f"token:{t['text']}", t))
    for f in snap["floats"]:
        items.append((f"{f['kind']}:{f['text']}", f))

    for i in range(len(items)):
        for j in range(i + 1, len(items)):
            a_label, a = items[i]
            b_label, b = items[j]
            if a_label.startswith("token:") and b_label.startswith("token:"):
                continue
            area = rects_intersect(a, b)
            if area > 1.0:
                hits.append({"a": a_label, "b": b_label, "area": round(area, 2)})
    return hits


def centering_ok(snap: dict) -> dict:
    vp = snap["viewport"] or {"width": 1280, "height": 800}
    inner = snap["inner"]
    name = snap["name"]
    out = {"ok": False, "inner_cx_err": None, "inner_cy_err": None, "name_cy_err": None}
    if not inner:
        return out
    cx = inner["x"] + inner["width"] / 2
    cy = inner["y"] + inner["height"] / 2
    out["inner_cx_err"] = round(abs(cx - vp["width"] / 2), 1)
    out["inner_cy_err"] = round(abs(cy - vp["height"] / 2), 1)
    if name:
        ncy = name["y"] + name["height"] / 2
        out["name_cy_err"] = round(abs(ncy - vp["height"] / 2), 1)
    # Allow ~8% of viewport for stack height / optical balance
    out["ok"] = out["inner_cx_err"] <= 24 and out["inner_cy_err"] <= vp["height"] * 0.1
    return out


def main():
    results = {"url": URL, "samples": {}, "duration_ms": None, "ok": True, "errors": []}

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(
            viewport={"width": 1280, "height": 800},
            reduced_motion="no-preference",
        )
        page = context.new_page()
        page.goto(URL, wait_until="domcontentloaded")
        page.wait_for_selector(".preloader", timeout=10000)
        t0 = time.perf_counter()
        page.wait_for_function(
            """() => {
              const el = document.querySelector('.preloader');
              return el && el.classList.contains('is-done');
            }""",
            timeout=12000,
        )
        results["duration_ms"] = round((time.perf_counter() - t0) * 1000, 1)
        browser.close()

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(
            viewport={"width": 1280, "height": 800},
            reduced_motion="no-preference",
        )
        page = context.new_page()
        page.goto(URL, wait_until="domcontentloaded")
        page.wait_for_selector(".preloader", timeout=10000)
        start = time.perf_counter()

        for target in CHECK_AT:
            elapsed = (time.perf_counter() - start) * 1000
            wait = (target - elapsed) / 1000
            if wait > 0:
                time.sleep(wait)
            snap = collect(page)
            hits = collision_report(snap)
            center = centering_ok(snap)
            page.screenshot(path=str(OUT / f"t{target}.png"), full_page=False)

            results["samples"][str(target)] = {
                "name_visible": bool(snap["name"]),
                "name_text": snap["name"]["text"] if snap["name"] else None,
                "token_count": len(snap["tokens"]),
                "float_count": len(snap["floats"]),
                "edu_labels": [f["text"] for f in snap["floats"] if f.get("kind") == "edu"],
                "collisions": hits,
                "centering": center,
            }
            if hits:
                results["ok"] = False
                results["errors"].append(f"collisions at {target}ms: {hits}")

        early = results["samples"]["900"]["float_count"]
        late = results["samples"]["2500"]["float_count"]
        results["float_count_early"] = early
        results["float_count_late"] = late

        # Name visible by ~1.7s (end of act 1)
        if not results["samples"]["1700"]["name_visible"]:
            results["ok"] = False
            results["errors"].append("name not visible by 1700ms")

        if late <= early:
            results["ok"] = False
            results["errors"].append(
                f"expected more floats at 2.5s than 0.9s (got {late} vs {early})"
            )

        # Centering at mid window
        c = results["samples"]["1700"]["centering"]
        results["centering"] = c
        if not c.get("ok"):
            results["ok"] = False
            results["errors"].append(f"stack not centered: {c}")

        for t, sample in results["samples"].items():
            for label in sample["edu_labels"]:
                if "Ontario College Graduate Certificate" in label or "Bachelor of Technology" in label:
                    results["ok"] = False
                    results["errors"].append(f"long edu string at {t}ms: {label}")

        edu_mid = results["samples"]["1700"]["edu_labels"]
        edu_late = results["samples"]["2500"]["edu_labels"]
        edu_any = edu_mid + edu_late
        if not any("Loyalist" in e for e in edu_any):
            results["ok"] = False
            results["errors"].append(f"missing Loyalist edu in phase 2: mid={edu_mid} late={edu_late}")
        if not any("Ansal" in e or "B.Tech" in e for e in edu_any):
            results["ok"] = False
            results["errors"].append(f"missing Ansal/B.Tech edu in phase 2: mid={edu_mid} late={edu_late}")

        d = results["duration_ms"]
        # FIRST_VISIT_MS=3500 + pad 120 → ~3620; allow ±300 around 3500–3620
        if d is None or not (3200 <= d <= 4000):
            results["ok"] = False
            results["errors"].append(f"duration {d}ms outside ~3500±300 (pad ok to ~3620)")

        browser.close()

    out_path = OUT / "report.json"
    out_path.write_text(json.dumps(results, indent=2), encoding="utf-8")
    print(json.dumps(results, indent=2))
    if not results["ok"]:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
