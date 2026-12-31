import json
import sys
import unittest

sys.path.insert(0, "tools")
from room_quote_export import csv_cell, export_room_quote_csv, export_room_quote_json


class TestRoomQuoteExport(unittest.TestCase):
    def test_csv_cell_neutralizes_formulas(self):
        self.assertEqual(csv_cell("=Sofa"), "'=Sofa")
        self.assertEqual(csv_cell("Oak Lamp"), "Oak Lamp")

    def test_export_tracks_missing_prices_and_escapes_names(self):
        items = [
            {"name": "=Rug", "price": "$200.00", "quantity": 2},
            {"name": "Mystery Lamp", "price": None, "quantity": 1},
        ]
        csv_out = export_room_quote_csv(items, tax_rate=0.1)
        lines = csv_out.strip().splitlines()
        self.assertIn("'=Rug", lines[1])
        self.assertTrue(lines[2].endswith(",missing_price"))
        self.assertTrue(lines[3].endswith(",$440.00,incomplete"))

        parsed = json.loads(export_room_quote_json(items, tax_rate=0.1))
        self.assertEqual(parsed["missing_price_items"], ["Mystery Lamp"])
        self.assertEqual(parsed["total_cents"], 44000)


if __name__ == "__main__":
    unittest.main()
