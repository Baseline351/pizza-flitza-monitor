#!/usr/bin/env python3
"""pf-monitor-server – liefert die gespeicherte Monitor-Seite lokal aus.

  http://127.0.0.1:8080/   -> /var/lib/pf-monitor/site/current/
"""
import http.server
import os
import posixpath
import sys
import urllib.parse

STATE_DIR = os.environ.get("PF_STATE", "/var/lib/pf-monitor")
HOST = os.environ.get("PF_HOST", "127.0.0.1")
PORT = int(os.environ.get("PF_PORT", "8080"))


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
                      ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json",
                      ".svg": "image/svg+xml", ".otf": "font/otf", ".ttf": "font/ttf", ".woff2": "font/woff2"}

    def translate_path(self, path):
        path = urllib.parse.unquote(path.split("?", 1)[0].split("#", 1)[0])
        parts = [p for p in posixpath.normpath(path).split("/") if p not in ("", ".", "..")]
        root = os.path.realpath(os.path.join(STATE_DIR, "site", "current"))
        return os.path.join(root, *parts)

    def end_headers(self):
        # Startseite und Karte nie aus dem Browser-Cache, Dateien mit Versionsnamen schon
        if self.path.split("?")[0] in ("/", "/index.html") or ".json" in self.path:
            self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def list_directory(self, path):
        self.send_error(404)
        return None

    def log_message(self, *args):
        pass  # keine Zugriffs-Logs (schont die SD-Karte)


def main():
    srv = http.server.ThreadingHTTPServer((HOST, PORT), Handler)
    print(f"pf-monitor-server läuft auf http://{HOST}:{PORT}/", flush=True)
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass
    return 0


if __name__ == "__main__":
    sys.exit(main())
