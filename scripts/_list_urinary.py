import bpy
from mathutils import Vector

KEYS = ("kidney", "ureter", "bladder", "urethra", "renal", "aorta", "vena cava", "iliac", "suprarenal", "adrenal", "nephron", "perineal")
rows = []
for obj in bpy.data.objects:
    n = obj.name.lower()
    if obj.type not in ("MESH", "CURVE"):
        continue
    if any(k in n for k in KEYS):
        bb = [obj.matrix_world @ Vector(c) for c in obj.bound_box]
        mn = Vector((min(v.x for v in bb), min(v.y for v in bb), min(v.z for v in bb)))
        mx = Vector((max(v.x for v in bb), max(v.y for v in bb), max(v.z for v in bb)))
        polys = len(obj.data.polygons) if obj.type == "MESH" else -1
        cols = ",".join(c.name for c in obj.users_collection)
        rows.append((obj.name, obj.type, polys, tuple(round(c, 3) for c in mn), tuple(round(c, 3) for c in mx), cols))

for r in sorted(rows):
    print("OBJ|" + "|".join(str(x) for x in r))
print("TOTAL", len(rows))
