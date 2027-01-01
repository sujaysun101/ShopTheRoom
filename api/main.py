"""Pure-stdlib HTTP server entrypoint for ShopTheRoom's non-TS Python backend."""

from __future__ import annotations

import json
import os
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from typing import Any

from api.service import compute_room_bundle, has_min_role, verify_hs256_jwt

MAX_BODY_BYTES = 1_048_576  # 1 MB


def _allowed_origins() -> set[str]:
    raw = os.environ.get("ALLOWED_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000")
    return {item.strip() for item in raw.split(",") if item.strip() and item.strip() != "*"}


class ShopTheRoomHandler(BaseHTTPRequestHandler):
    def _send_json(self, status: int, payload: dict[str, Any]) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Referrer-Policy", "strict-origin-when-cross-origin")
        origin = self.headers.get("Origin", "")
        if origin and origin in _allowed_origins():
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Vary", "Origin")
        self.end_headers()
        self.wfile.write(body)

    def _authenticate(self, required_role: str) -> dict[str, Any] | None:
        auth = self.headers.get("Authorization", "")
        if not auth.startswith("Bearer "):
            self._send_json(401, {"error": "missing bearer token"})
            return None
        code, result = verify_hs256_jwt(auth[7:].strip())
        if code != 200 or not isinstance(result, dict):
            self._send_json(code, {"error": str(result)})
            return None
        if not has_min_role(result.get("role"), required_role):
            self._send_json(403, {"error": "insufficient role"})
            return None
        return result

    def do_GET(self) -> None:  # noqa: N802
        if self.path == "/health":
            self._send_json(200, {"status": "ok", "service": "shoptheroom-api"})
            return
        if self.path == "/ready":
            configured = len(os.environ.get("SHOPTHEROOM_JWT_SECRET", "").strip()) >= 32
            if not configured:
                self._send_json(503, {"status": "not_ready", "reason": "signing secret missing"})
                return
            self._send_json(200, {"status": "ready"})
            return
        if self.path == "/api/admin/status":
            if self._authenticate("admin") is None:
                return
            self._send_json(200, {"status": "admin_ok"})
            return
        self._send_json(404, {"error": "not found"})

    def do_POST(self) -> None:  # noqa: N802
        if self.path != "/api/bundles/quote":
            self._send_json(404, {"error": "not found"})
            return
        if self._authenticate("member") is None:
            return
        length = int(self.headers.get("Content-Length", "0"))
        if length <= 0 or length > MAX_BODY_BYTES:
            self._send_json(413 if length > MAX_BODY_BYTES else 400, {"error": "invalid body size"})
            return
        try:
            payload = json.loads(self.rfile.read(length))
            summary = compute_room_bundle(payload.get("items", []), payload.get("budget_usd"))
        except (ValueError, json.JSONDecodeError, TypeError) as exc:
            self._send_json(400, {"error": str(exc)})
            return
        self._send_json(200, summary.__dict__)


def main() -> None:
    port = int(os.environ.get("PORT", "8085"))
    server = ThreadingHTTPServer(("0.0.0.0", port), ShopTheRoomHandler)
    server.serve_forever()


if __name__ == "__main__":
    main()
