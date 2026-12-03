import sys, json
sys.path.insert(0, "/home/claude/aspen/scripts")
from rdriver import Renderer
OUT = "/home/claude/aspen/work/anchors"
shots = {
}
shots2 = {
 "int-balcony-door":      ([2.8, 1.6, 2.3],  [-3.5, 1.2, -3.8], 53.4),
 "int-kitchen-hero-v1":   ([-5.8, 1.6, -5.0], [-1.0, 1.3, 1.5], 53.4),
 "int-kitchen-hero-v2":   ([-4.6, 1.6, -6.3], [-1.5, 1.2, 1.0], 53.4),
 "int-living-hero-v1":    ([-5.8, 1.6, -2.5], [4.0, 1.3, -2.0], 53.4),
 
 "int-kitchen-island-laptop-position": ([-3.55, 1.32, -5.05], [-3.55, 0.78, 0.6], 37.9),
}
r = Renderer(glb="aspen-with-site.glb", w=1920, h=1080)
for n in ["neighbour", "coastal_slopes"]:
    r.page.evaluate("([n]) => window.setVisible(n, false)", [n])
r.call("tweak", {})
for n in ["wooden_cutting_board","Circle012","lemon"]:
    r.page.evaluate("([n]) => window.setVisible(n, false)", [n])
for name, (pos, tgt, fov) in shots2.items():
    r.shot(f"{OUT}/{name}.png", pos=pos, target=tgt, fov=fov, w=1920, h=1080, sunAz=250, sunEl=35, hemi=2.4, sun=2.2, bg=0xbcd3e6, cull=False, exposure=1.1)
r.close()
