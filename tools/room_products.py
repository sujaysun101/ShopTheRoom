
"""Room product ordering and removal with running totals."""
from dataclasses import dataclass
@dataclass
class Product: name:str; price:float
def sort_by_price(products, default_order=None):
    return sorted(products, key=lambda p: p.price)
def remove_product(products, name):
    out=[p for p in products if p.name!=name]
    if len(out)==len(products): raise ValueError(f"product not in room: {name}")
    return out
def room_total(products):
    return round(sum(p.price for p in products),2)
