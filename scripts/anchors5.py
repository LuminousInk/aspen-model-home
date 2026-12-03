import math, sys, os
sys.path.insert(0, "/home/claude/aspen/scripts")
from rdriver import Renderer
OUT = "/home/claude/aspen/work/anchors5"; os.makedirs(OUT, exist_ok=True)
CAM_Y = 7.6; C = (0.1, 0.0, 3.6)
r = Renderer(glb="aspen-with-site.glb", w=1920, h=1080); ev = r.page.evaluate
r.call("setVisible", "neighbour"); r.call("tweak", {})
ev("window.slopeRoofs({deg:8,overhang:0.7})"); ev("window.addStreet({z:-25})"); ev("window.addYard({z:-25})"); ev("window.addEquip()")
sun = dict(sunEl=38, hemi=1.25, sun=2.4, bg=0xb9d2e8)
# stage -> equipment visible
EQ = {180:['eq_container','eq_masts','eq_rails','eq_mats'],225:['eq_container','eq_masts','eq_rails','eq_mats'],
 270:['eq_container','eq_masts','eq_rails','eq_mats','eq_panels','eq_pallets'],315:['eq_container','eq_masts','eq_rails','eq_mats','eq_panels','eq_pallets'],
 0:['eq_container','eq_masts','eq_rails','eq_mats','eq_panels','eq_pallets'],45:['eq_container','eq_masts','eq_rails','eq_mats','eq_panels','eq_pallets'],
 90:['eq_container','eq_masts','eq_rails','eq_mats','eq_panels','eq_pallets'],135:[]}
for az in (180,225,270,315,0,45,90,135):
    ev(f"window.setEquip({EQ[az]})")
    t = math.radians(az); R = 38.0
    pos = [C[0]+R*math.sin(t), CAM_Y, C[2]-R*math.cos(t)]
    r.shot(f"{OUT}/orbit-az{az:03d}.png", pos=pos, target=[C[0],0.6,C[2]], fov=45.7, sunAz=225 if az!=225 else 200, **sun)
r.close()
