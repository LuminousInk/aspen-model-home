import math, sys, os
sys.path.insert(0, "/home/claude/aspen/scripts")
from rdriver import Renderer
OUT = "/home/claude/aspen/work/anchors3"; os.makedirs(OUT, exist_ok=True)
CAM_Y = 7.6; C = (0.1, 0.0, 3.6)
r = Renderer(glb="aspen-with-site.glb", w=1920, h=1080); ev = r.page.evaluate
print("hid neighbours:", r.call("setVisible", "neighbour")); print(r.call("tweak", {}))
print(ev("window.slopeRoofs({deg:11,overhang:0.8,maxRise:1.9})")["comps"], "roof comps")
print(ev("window.addStreet({z:-25})")); print(ev("window.addYard({z:-25})"))
sun = dict(sunEl=38, hemi=1.25, sun=2.4, bg=0xb9d2e8)
def orbit(az, R, name, tgt=None, **kw):
    t = math.radians(az)
    pos = [C[0] + R * math.sin(t), CAM_Y, C[2] - R * math.cos(t)]
    r.shot(f"{OUT}/{name}.png", pos=pos, target=tgt or [C[0], 0.6, C[2]], fov=45.7, sunAz=225 if az != 225 else 200, **sun)
mode = sys.argv[1] if len(sys.argv) > 1 else "orbit"
if mode == "orbit":
    for az in (180, 225, 270, 315, 0, 45, 90, 135): orbit(az, 38.0, f"orbit-az{az:03d}")
    t = math.radians(252); R = 47
    r.shot(f"{OUT}/orbit-hero.png", pos=[C[0]+R*math.sin(t), 7.6, C[2]-R*math.cos(t)], target=[6,0.8,6], fov=45.7, sunAz=225, **sun)
else:
    print(ev("window.addCar({x:8.7,z:-14.3,rot:-4})"))
    for az, R, tx in ((10, 46, 6), (20, 46, 6), (30, 46, 6), (350, 46, 6)):
        t = math.radians(az)
        r.shot(f"{OUT}/front-az{az:03d}.png", pos=[C[0]+R*math.sin(t), 7.6, C[2]-R*math.cos(t)], target=[tx, 0.8, -6], fov=45.7, sunAz=225, **sun)
r.close()
