import time
import unittest

from api.service import compute_room_bundle, has_min_role, sign_hs256_jwt, verify_hs256_jwt


class TestShopTheRoomPythonApi(unittest.TestCase):
    def test_jwt_fail_closed_and_rbac(self) -> None:
        code, _ = verify_hs256_jwt("a.b.c", secret="")
        self.assertEqual(code, 503)

        secret = "s" * 40
        tok = sign_hs256_jwt({"sub": "u1", "role": "member", "exp": time.time() + 60}, secret)
        code, claims = verify_hs256_jwt(tok, secret=secret)
        self.assertEqual(code, 200)
        assert isinstance(claims, dict)
        self.assertTrue(has_min_role(claims["role"], "viewer"))
        self.assertFalse(has_min_role(claims["role"], "admin"))

        expired = sign_hs256_jwt({"sub": "u1", "role": "admin", "exp": time.time() - 5}, secret)
        self.assertEqual(verify_hs256_jwt(expired, secret=secret)[0], 401)

    def test_room_bundle_decimal_total_and_missing_prices(self) -> None:
        summary = compute_room_bundle(
            [
                {"name": "Sofa", "price_usd": "899.99", "qty": 1},
                {"name": "Lamp", "price_usd": "45.50", "qty": 2},
                {"name": "Vintage Rug", "price_usd": None, "qty": 1},
            ],
            budget_usd="1000.00",
        )
        self.assertEqual(summary.total_usd, "990.99")
        self.assertEqual(summary.priced_items, 2)
        self.assertEqual(summary.missing_price_items, 1)
        self.assertTrue(summary.within_budget)

    def test_room_bundle_rejects_negative_and_bad_qty(self) -> None:
        with self.assertRaises(ValueError):
            compute_room_bundle([{"price_usd": "-10.00", "qty": 1}])
        with self.assertRaises(ValueError):
            compute_room_bundle([{"price_usd": "10.00", "qty": 0}])


if __name__ == "__main__":
    unittest.main()
