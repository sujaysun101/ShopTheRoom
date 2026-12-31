"""Formula-safe CSV and JSON exporters for room shopping summaries."""
from __future__ import annotations

import csv
import io
import json

from tools.room_total_summary import format_usd, parse_price_cents, summarize_room_prices


def csv_cell(value: object) -> str:
    text = "" if value is None else str(value)
    if text and text[0] in ("=", "+", "-", "@", "\t", "\r"):
        return "'" + text
    return text


def export_room_quote_csv(items: list[dict], tax_rate: float = 0.0) -> str:
    """Export room line items and total summary rows safely for spreadsheets."""
    summary = summarize_room_prices(items, tax_rate=tax_rate)
    buf = io.StringIO()
    writer = csv.writer(buf, lineterminator="\n")
    writer.writerow(["item", "quantity", "unit_price", "line_total", "status"])
    for item in items or []:
        name = str(item.get("name", "Unnamed item")).strip() or "Unnamed item"
        qty = int(item.get("quantity", 1))
        cents = item.get("price_cents")
        unit_cents = int(cents) if cents is not None and int(cents) >= 0 else parse_price_cents(item.get("price"))
        if unit_cents is None:
            writer.writerow([csv_cell(name), qty, "", "", "missing_price"])
        else:
            writer.writerow([
                csv_cell(name),
                qty,
                format_usd(unit_cents),
                format_usd(unit_cents * qty),
                "priced",
            ])
    writer.writerow(["TOTAL", summary["priced_unit_count"], "", summary["formatted_total"], "complete" if summary["is_complete"] else "incomplete"])
    return buf.getvalue()


def export_room_quote_json(items: list[dict], tax_rate: float = 0.0) -> str:
    return json.dumps(summarize_room_prices(items, tax_rate=tax_rate), indent=2, sort_keys=True)
