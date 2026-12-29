"""Price/dimension formatting for room listings."""
def price(cents,currency="$"):
 if cents<0: raise ValueError("negative price")
 return f"{currency}{cents/100:,.2f}"
def dimensions(w,h,unit="in"):
 if w<=0 or h<=0: raise ValueError("dimensions must be positive")
 fmt=lambda v: ("%g"%v)
 return f"{fmt(w)} x {fmt(h)} {unit}"
def price_per_sqft(cents,w_ft,h_ft):
 if w_ft<=0 or h_ft<=0: raise ValueError("area must be positive")
 return price(round(cents/(w_ft*h_ft)))+"/sq ft"
