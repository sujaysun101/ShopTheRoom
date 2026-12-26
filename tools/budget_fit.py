"""Check whether room products fit a budget."""
from dataclasses import dataclass
@dataclass
class Product:
    name: str
    price_cents: int
    essential: bool = False
def total_cents(products):
    return sum(int(p.price_cents) for p in products)
def fits_budget(products, budget_cents):
    return total_cents(products) <= int(budget_cents)
def remaining_cents(products, budget_cents):
    return int(budget_cents) - total_cents(products)
def select_within_budget(products, budget_cents):
    """Essentials first (input order), then optional items in input order, skipping anything that would exceed the budget."""
    ordered = [p for p in products if p.essential] + [p for p in products if not p.essential]
    chosen, spent = [], 0
    for p in ordered:
        if spent + int(p.price_cents) <= int(budget_cents):
            chosen.append(p)
            spent += int(p.price_cents)
    return chosen
def over_budget_items(products, budget_cents):
    """Products that cannot fit even on their own within the budget."""
    return [p for p in products if int(p.price_cents) > int(budget_cents)]
