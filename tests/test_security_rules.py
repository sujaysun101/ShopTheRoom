import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RULES = ROOT / "firestore.rules"
SERVER = ROOT / "server.ts"


class TestShopTheRoomSecurity(unittest.TestCase):
    def test_firestore_rules_prevent_role_self_escalation(self):
        src = RULES.read_text(encoding="utf-8")
        self.assertIn("hasNoPrivilegedRole(request.resource.data)", src)
        self.assertIn("(roleUnchanged() || isAdmin())", src)
        self.assertIn("allow read, write: if false;", src)

    def test_server_sets_security_headers_env_port_and_json_limit(self):
        src = SERVER.read_text(encoding="utf-8")
        self.assertIn("process.env.PORT", src)
        self.assertIn("express.json({ limit: '1mb' })", src)
        self.assertIn("X-Content-Type-Options", src)
        self.assertIn("X-Frame-Options", src)
        self.assertIn("disable('x-powered-by')", src)


if __name__ == "__main__":
    unittest.main()
