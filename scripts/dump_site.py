import json, sys
sys.path.insert(0, "/home/claude/aspen/scripts")
from rdriver import Renderer

glb = sys.argv[1]
depth = int(sys.argv[2]) if len(sys.argv) > 2 else 0
r = Renderer(glb=glb, w=640, h=360)
d = r.call("dump", depth)
for n in d:
    if n["d"] == 0 and n["name"] in ("home",):
        print(f"[home] c={n['c']} s={n['s']} tri={n['tri']}")
    else:
        print("  " * n["d"], f"{n['name']!r:46} kids={n['kids']:<4} tri={n['tri']:<7} c={n['c']} s={n['s']}")
r.close()
