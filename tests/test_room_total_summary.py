"""Tests for deterministic room total summary helper."""
import pytest
from tools.room_total_summary import format_usd, parse_price_cents, summarize_room_prices


def test_parse_price_cents_variants():
    assert parse_price_cents("$1,299.50") == 129950
    assert parse_price_cents("45") == 4500
    assert parse_price_cents(19.99) == 1999
    assert parse_price_cents(None) is None
    assert parse_price_cents("TBD") is None
    assert parse_price_cents("-10.00") is None
    assert parse_price_cents(True) is None


def test_summarize_room_prices_with_tax_and_missing():
    items = [
        {"name": "Sofa", "price": "$1,200.00", "quantity": 1},
        {"name": "Lamp", "price_cents": 7500, "quantity": 2},
        {"name": "Custom Rug", "price": "call for quote"},
    ]
    summary = summarize_room_prices(items, tax_rate=0.08)
    assert summary["subtotal_cents"] == 135000
    assert summary["tax_cents"] == 10800
    assert summary["total_cents"] == 145800
    assert summary["formatted_subtotal"] == "$1,350.00"
    assert summary["formatted_total"] == "$1,458.00"
    assert summary["priced_unit_count"] == 3
    assert summary["missing_price_items"] == ["Custom Rug"]
    assert summary["is_complete"] is False


def test_summarize_empty_and_invalid_inputs():
    empty = summarize_room_prices([])
    assert empty["total_cents"] == 0
    assert empty["formatted_total"] == "$0.00"
    assert empty["is_complete"] is True
    assert format_usd(0) == "$0.00"

    with pytest.raises(ValueError):
        summarize_room_prices([{"name": "Chair", "price": 50, "quantity": 0}])
    with pytest.raises(ValueError):
        summarize_room_prices([], tax_rate=-0.05)
