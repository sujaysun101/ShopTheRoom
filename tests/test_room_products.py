
import unittest,sys; sys.path.insert(0,"tools")
from room_products import Product, sort_by_price, remove_product, room_total
P=[Product("lamp",40.0),Product("rug",120.0),Product("mug",12.5)]
class T(unittest.TestCase):
 def test_sort(self):
  self.assertEqual([p.name for p in sort_by_price(P)],["mug","lamp","rug"])
 def test_remove_updates_total(self):
  left=remove_product(P,"rug"); self.assertEqual(room_total(left),52.5)
 def test_remove_missing(self):
  with self.assertRaises(ValueError): remove_product(P,"sofa")
if __name__=="__main__": unittest.main()
