#!/usr/bin/env python3
"""Lokale Vorschau: baut die Seite, zeigt sie auf http://localhost:8090
und baut bei jeder Aenderung in content/, templates/ oder static/ neu.

    .venv/bin/python scripts/serve.py [port]
"""
import functools
import http.server
import sys
import threading
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build  # noqa: E402

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8090
WATCH = [build.CONTENT, build.ROOT / "templates", build.STATIC]


def snapshot():
    return {p: p.stat().st_mtime for d in WATCH for p in d.rglob("*") if p.is_file()}


def watch():
    last = snapshot()
    while True:
        time.sleep(0.7)
        now = snapshot()
        if now != last:
            last = now
            try:
                build.build()
            except Exception as e:
                print(f"!! Build-Fehler: {e}")


class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def send_error(self, code, message=None, explain=None):
        if code == 404 and (build.OUT / "404.html").is_file():
            body = (build.OUT / "404.html").read_bytes()
            self.send_response(404)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        else:
            super().send_error(code, message, explain)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


if __name__ == "__main__":
    build.build()
    threading.Thread(target=watch, daemon=True).start()
    handler = functools.partial(Handler, directory=str(build.OUT))
    with http.server.ThreadingHTTPServer(("127.0.0.1", PORT), handler) as httpd:
        print(f"Vorschau: http://localhost:{PORT}  (Strg+C beendet)")
        httpd.serve_forever()
