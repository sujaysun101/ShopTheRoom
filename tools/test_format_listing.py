from format_listing import price,dimensions,price_per_sqft
def test_price(): assert price(123456)=="$1,234.56"
def test_dims(): assert dimensions(84,36)=="84 x 36 in"
def test_ppsf(): assert price_per_sqft(100000,10,10)=="$10.00/sq ft"
