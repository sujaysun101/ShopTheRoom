"""Deterministic room price total summary with explicit missing-price tracking."""
from decimal import Decimal, InvalidOperation
import re

_PRICE_RE = re.compile(r"^-?\$?\s*(\d{1,3}(?:,\d{3})*|\d+)(?:\.(\d{1,2}))?$")


def parse_price_cents(value):
    """Parse a price (int/float/Decimal/str like '$1,299.50') into integer cents.

    Returns None when the value is missing or unparseable instead of guessing.
    """
    if value is None or isinstance(value, bool):
        return None
    if isinstance(value, int):
        return value * 100 if value >= 0 else None
    if isinstance(value, (float, Decimal)):
        try:
            d = Decimal(str(value))
        except InvalidOperation:
            return None
        if d < 0:
            return None
        return int((d * 100).quantize(Decimal("1")))
    text = str(value).strip()
    if not text or text.startswith("-"):
        return None
    match = _PRICE_RE.match(text)
    if not match:
        return None
    dollars = match.group(1).replace(",", "")
    cents = (match.group(2) or "00").ljust(2, "0")
    return int(dollars) * 100 + int(cents)


def format_usd(cents):
    """Format integer cents as a USD display string like '$1,299.50'."""
    return f"${cents / 100:,.2f}"


def summarize_room_prices(items, tax_rate=0.0):
    """Compute a transparent room total summary from iterable of item dicts.

    Each item may include 'name', 'price' (USD or formatted string) or 'price_cents',
    and optional 'quantity' (defaults to 1). Unpriced items are listed in
    'missing_price_items' rather than silently treated as $0.
    """
    if tax_rate < 0:
        raise ValueError("tax_rate cannot be negative")

    subtotal_cents = 0
    priced_count = 0
    missing_price_items = []

    for item in items or []:
        name = str(item.get("name", "Unnamed item")).strip() or "Unnamed item"
        qty = int(item.get("quantity", 1))
        if qty <= 0:
            raise ValueError(f"quantity must be positive for {name}")

        if "price_cents" in item and item["price_cents"] is not None:
            unit_cents = int(item["price_cents"]) if int(item["price_cents"]) >= 0 else None
        else:
            unit_cents = parse_price_cents(item.get("price"))

        if unit_cents is None:
            missing_price_items.append(name)
            continue

        subtotal_cents += unit_cents * qty
        priced_count += qty

    tax_cents = round(subtotal_cents * float(tax_rate))
    total_cents = subtotal_cents + tax_cents

    return {
        "subtotal_cents": subtotal_cents,
        "tax_cents": tax_cents,
        "total_cents": total_cents,
        "formatted_subtotal": format_usd(subtotal_cents),
        "formatted_total": format_usd(total_cents),
        "priced_unit_count": priced_count,
        "missing_price_items": missing_price_items,
        "is_complete": not missing_price_items,
    }
