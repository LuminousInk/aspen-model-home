import math, sys, os
sys.path.insert(0, "/home/claude/aspen/scripts")
from rdriver import Renderer
OUT = "/home/claude/aspen/work/anchors3"
r = Renderer(glb="aspen-with-site.glb", w=1920, h=1080); ev = r.page.evaluate
r.call("setVisible", "neighbour"); r.call("tweak", {})
ev("window.slopeRoofs({deg:11,overhang:0.8,maxRise:1.9})"); ev("window.addStreet({z:-25})"); ev("window.addYard({z:-25})")
print(ev("window.addCar({x:8.7,z:-14.3,rot:-4})"))
sun = dict(sunAz=225, sunEl=38, hemi=1.25, sun=2.4, bg=0xb9d2e8)
cands = {"fa": ([-2, 9.2, -33], [8, 0.8, -9], 52), "fb": ([10, 9.2, -33], [6, 0.8, -9], 52), "fc": ([22, 9.2, -34], [4, 0.8, -8], 52), "fd": ([0, 11.0, -38], [6, 0.8, -8], 50)}
for n, (p, t, f) in cands.items():
    r.shot(f"{OUT}/front-{n}.png", pos=p, target=t, fov=f, **sun)
r.close()
