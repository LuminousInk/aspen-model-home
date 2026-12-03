import sys
sys.path.insert(0, "/home/claude/aspen/scripts")
from rdriver import Renderer
r = Renderer(glb="aspen-with-site.glb", w=640, h=360)
d = r.call("dump", 1)
sect = None
for n in d:
    if n["d"] == 0: sect = n["name"]; continue
    if sect == "terrain":
        print(f"T {n['name']!r:44} kids={n['kids']:<4} tri={n['tri']:<7} c={n['c']} s={n['s']}")
    if sect == "furniture":
        print(f"F {n['name']!r:44} tri={n['tri']:<6} c={n['c']} s={n['s']}")
r.close()
