"""Shared Playwright driver for the anchor renderer.

Usage as a module is avoided on purpose; each task script imports this file by path.
"""
import base64, json, subprocess, sys, time
from playwright.sync_api import sync_playwright

CHROME = "/usr/bin/google-chrome"
ARGS = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist",
        "--enable-webgl", "--no-sandbox", "--disable-dev-shm-usage", "--js-flags=--max-old-space-size=4096"]


def start_server(port=8765):
    p = subprocess.Popen(["node", "/home/claude/aspen/scripts/serve.mjs", str(port)],
                         stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    p.stdout.readline()
    return p


class Renderer:
    def __init__(self, glb="aspen-with-site.glb", w=1920, h=1080, port=8765):
        self.srv = start_server(port)
        self.pw = sync_playwright().start()
        self.browser = self.pw.chromium.launch(executable_path=CHROME, headless=True, args=ARGS)
        self.page = self.browser.new_page(viewport={"width": 640, "height": 360})
        self.page.on("console", lambda m: print("[console]", m.text[:300]) if m.type in ("error", "warning") else None)
        self.page.on("pageerror", lambda e: print("[pageerror]", str(e)[:400]))
        t = time.time()
        self.page.goto(f"http://127.0.0.1:{port}/render.html?glb={glb}&w={w}&h={h}")
        self.page.wait_for_function("window.__ready === true", timeout=600000)
        print(f"loaded {glb} in {time.time()-t:.1f}s", flush=True)

    def call(self, fn, arg=None):
        return self.page.evaluate(f"(a) => window.{fn}(a)", arg)

    def shot(self, path, **opts):
        t = time.time()
        data = self.page.evaluate("(o) => window.shot(o)", opts)
        with open(path, "wb") as f:
            f.write(base64.b64decode(data.split(",", 1)[1]))
        print(f"  wrote {path} ({time.time()-t:.1f}s)", flush=True)

    def close(self):
        try:
            self.browser.close(); self.pw.stop()
        finally:
            self.srv.terminate()
