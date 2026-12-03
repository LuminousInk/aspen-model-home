import sys
sys.path.insert(0, "/home/claude/aspen/scripts")
from rdriver import Renderer
OUT = "/home/claude/aspen/work/anchors"
r = Renderer(glb="aspen-with-site.glb", w=1920, h=1080)
# setVisible takes two args; call via page.evaluate directly
for n in ["terrain", "coastal_slopes", "ocean", "neighbour", "vegetation", "roofs", "ceilings", "lowerwalls", "lowerceilings", "lowerbase", "lowerfloors", "inlower", "lowerfixtures", "out-1,0", "pathlower"]:
    c = r.page.evaluate("([n]) => window.setVisible(n, false)", [n])
    print(f"hide {n}: {c}")
r.shot(f"{OUT}/plan-topdown.png", pos=[0.1, 80, 3.6], target=[0.1, 0, 3.6], ortho={"l": -26, "r": 26, "t": 14.625, "b": -14.625},
       bg=0xf4f4f2, sunAz=200, sunEl=70, hemi=2.2, sun=1.2, cull=False, exposure=1.0)
r.close()
