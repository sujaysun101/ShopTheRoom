"""Non-TS Python backend pricing and auth helpers for ShopTheRoom."""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
import time
from dataclasses import dataclass
from decimal import Decimal, InvalidOperation, ROUND_HALF_UP
from typing import Any

ROLE_ORDER = {"viewer": 1, "member": 2, "admin": 3}


def _b64url_encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def _b64url_decode(segment: str) -> bytes:
    pad = "=" * (-len(segment) % 4)
    return base64.urlsafe_b64decode(segment + pad)


def sign_hs256_jwt(payload: dict[str, Any], secret: str) -> str:
    if not secret or len(secret.strip()) < 32:
        raise RuntimeError("SHOPTHEROOM_JWT_SECRET must be at least 32 characters")
    header = _b64url_encode(json.dumps({"alg": "HS256", "typ": "JWT"}, separators=(",", ":")).encode())
    body = _b64url_encode(json.dumps(payload, separators=(",", ":")).encode())
    signing_input = f"{header}.{body}".encode("ascii")
    sig = hmac.new(secret.encode("utf-8"), signing_input, hashlib.sha256).digest()
    return f"{header}.{body}.{_b64url_encode(sig)}"


def verify_hs256_jwt(token: str, secret: str | None = None, now: float | None = None) -> tuple[int, dict[str, Any] | str]:
    """Fail-closed HS256 JWT verification returning (http_status, claims_or_error)."""
    key = os.environ.get("SHOPTHEROOM_JWT_SECRET", "") if secret is None else secret
    if not key or len(key.strip()) < 32:
        return 503, "auth signing secret is not configured"
    parts = token.split(".")
    if len(parts) != 3:
        return 401, "malformed token"
    try:
        header = json.loads(_b64url_decode(parts[0]))
        if header.get("alg") != "HS256":
            return 401, "unsupported signing algorithm"
        signing_input = f"{parts[0]}.{parts[1]}".encode("ascii")
        expected = hmac.new(key.encode("utf-8"), signing_input, hashlib.sha256).digest()
        provided = _b64url_decode(parts[2])
        if not hmac.compare_digest(expected, provided):
            return 401, "invalid token signature"
        claims = json.loads(_b64url_decode(parts[1]))
    except (ValueError, json.JSONDecodeError):
        return 401, "invalid token encoding"

    exp = claims.get("exp")
    ts = time.time() if now is None else now
    if not isinstance(exp, (int, float)) or exp <= ts:
        return 401, "token expired"
    if not claims.get("sub"):
        return 401, "missing subject"
    if claims.get("role") not in ROLE_ORDER:
        return 403, "unknown role"
    return 200, claims


def has_min_role(role: str | None, required: str) -> bool:
    if role not in ROLE_ORDER or required not in ROLE_ORDER:
        return False
    return ROLE_ORDER[role] >= ROLE_ORDER[required]


@dataclass(frozen=True)
class RoomBundleSummary:
    total_usd: str
    priced_items: int
    missing_price_items: int
    within_budget: bool | None


def compute_room_bundle(items: list[dict[str, Any]], budget_usd: str | float | int | None = None) -> RoomBundleSummary:
    """Compute exact Decimal room bundle total, preserving unpriced items explicitly."""
    if len(items) > 200:
        raise ValueError("room bundle exceeds maximum of 200 items")
    total = Decimal("0.00")
    priced = 0
    missing = 0
    for item in items:
        raw_price = item.get("price_usd")
        if raw_price is None or raw_price == "":
            missing += 1
            continue
        try:
            price = Decimal(str(raw_price))
        except (InvalidOperation, ValueError) as exc:
            raise ValueError(f"invalid price_usd: {raw_price!r}") from exc
        if not price.is_finite() or price < 0:
            raise ValueError("price_usd must be finite and non-negative")
        raw_qty = item.get("qty", 1)
        if not isinstance(raw_qty, int) or isinstance(raw_qty, bool) or raw_qty <= 0 or raw_qty > 100:
            raise ValueError("qty must be an integer between 1 and 100")
        total += price * raw_qty
        priced += 1

    rounded = total.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    within: bool | None = None
    if budget_usd is not None and budget_usd != "":
        budget = Decimal(str(budget_usd))
        if not budget.is_finite() or budget < 0:
            raise ValueError("budget_usd must be finite and non-negative")
        within = rounded <= budget

    return RoomBundleSummary(
        total_usd=str(rounded),
        priced_items=priced,
        missing_price_items=missing,
        within_budget=within,
    )
