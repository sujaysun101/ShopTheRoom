import sys; sys.path.insert(0, "tools")
from budget_fit import Product, total_cents, fits_budget, remaining_cents, select_within_budget, over_budget_items
P = [Product("Sofa", 70000, essential=True), Product("Lamp", 8000), Product("Rug", 25000), Product("Art", 40000)]
def test_totals():
    assert total_cents(P) == 143000
    assert fits_budget(P, 150000) is True
    assert fits_budget(P, 100000) is False
    assert remaining_cents(P, 150000) == 7000
def test_select_essentials_first():
    chosen = select_within_budget(P, 100000)
    assert [p.name for p in chosen] == ["Sofa", "Lamp"]
def test_over_budget():
    assert [p.name for p in over_budget_items(P, 60000)] == ["Sofa"]
    assert over_budget_items(P, 100000) == []
