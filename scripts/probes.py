import sys, json
sys.path.insert(0, "/home/claude/aspen/scripts")
from rdriver import Renderer
OUT = "/home/claude/aspen/work/anchors"
probes = json.loads(sys.argv[1])
r = Renderer(glb="aspen-with-site.glb", w=1280, h=720)
for n in ["neighbour", "coastal_slopes"]:
    r.page.evaluate("([n]) => window.setVisible(n, false)", [n])
print(r.call("tweak", {}))
for name, (pos, tgt, fov) in probes.items():
    r.shot(f"{OUT}/probe-{name}.png", pos=pos, target=tgt, fov=fov, w=1280, h=720, sunAz=250, sunEl=35, hemi=2.4, sun=2.2, bg=0xbcd3e6, cull=False, exposure=1.1)
r.close()
