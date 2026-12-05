import sys, json
from playwright.sync_api import sync_playwright
def run(w,h,tag,mobile=False):
    with sync_playwright() as p:
        b=p.chromium.launch(args=["--use-gl=swiftshader"]); c=b.new_context(viewport={"width":w,"height":h},device_scale_factor=1,has_touch=mobile,is_mobile=mobile)
        pg=c.new_page(); errs=[]; pg.on("console",lambda m: errs.append(m.text) if m.type=="error" else None); pg.on("pageerror",lambda e: errs.append(str(e)))
        pg.goto("http://localhost:8765/index.html"); pg.wait_for_timeout(1500); pg.screenshot(path=f"/tmp/{tag}-0.png")
        pg.wait_for_timeout(9000); pg.screenshot(path=f"/tmp/{tag}-autoplay.png")
        # scroll test: stop autoplay by scrolling to ~ 60% build
        H=pg.evaluate("document.documentElement.scrollHeight - innerHeight"); pg.mouse.wheel(0,10)
        for frac,name in ((0.25,"a"),(0.45,"b"),(0.62,"hold"),(0.9,"fly")):
            pg.evaluate(f"window.scrollTo(0,{int(H*frac)})"); pg.wait_for_timeout(1500); pg.screenshot(path=f"/tmp/{tag}-{name}.png")
        sw=pg.evaluate("document.documentElement.scrollWidth"); print(tag,"scrollWidth",sw,"vw",w,"errors",errs[:5],"H",H)
        b.close()
run(1440,900,"d"); run(390,844,"m",True)
