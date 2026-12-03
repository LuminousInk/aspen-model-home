import math, sys, os
sys.path.insert(0, "/home/claude/aspen/scripts")
from rdriver import Renderer

OUT = "/home/claude/aspen/work/anchors2"
azs = [int(a) for a in sys.argv[1].split(",")] if len(sys.argv) > 1 else [180, 225, 270, 315, 0, 45, 90, 135]
R = float(sys.argv[2]) if len(sys.argv) > 2 else 40.0
CAM_Y = 7.6
C = (0.1, 0.0, 3.6)           # orbit centre (x,z) ; target y below
r = Renderer(glb="aspen-with-site.glb", w=1920, h=1080)
print("hid neighbours:", r.call("setVisible", "neighbour")); print(r.call("tweak", {}))
print(r.page.evaluate("window.slopeRoofs({deg:11,overhang:0.8,maxRise:1.9})")["comps"], "roof comps")
print(r.page.evaluate("window.addStreet({z:-22})"))
for az in azs:
    t = math.radians(az)
    pos = [C[0] + R * math.sin(t), CAM_Y, C[2] - R * math.cos(t)]
    # sun: late-afternoon-ish, lit from model-west/south-west so the deck side is readable
    r.shot(f"{OUT}/orbit-az{az:03d}.png", pos=pos, target=[C[0], 0.6, C[2]], fov=45.7,
           sunAz=225 if az not in (225,) else 200, sunEl=38, hemi=1.25, sun=2.4, bg=0xb9d2e8)
r.close()
