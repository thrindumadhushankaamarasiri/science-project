import json, struct, sys
import numpy as np

def load(path):
    with open(path, 'rb') as f:
        data = f.read()
    _, _, length = struct.unpack('<4sII', data[:12])
    off = 12
    js = None
    binc = None
    while off < length:
        clen, ctype = struct.unpack('<II', data[off:off+8])
        chunk = data[off+8:off+8+clen]
        if ctype == 0x4E4F534A:
            js = json.loads(chunk)
        elif ctype == 0x004E4942:
            binc = chunk
        off += 8 + clen
    return js, binc

js, binc = load('public/models/urinary_system.glb')
verts = {}
centers = {}
for n in js['nodes']:
    if 'mesh' not in n:
        continue
    prim = js['meshes'][n['mesh']]['primitives'][0]
    a = js['accessors'][prim['attributes']['POSITION']]
    bv = js['bufferViews'][a['bufferView']]
    start = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    stride = bv.get('byteStride', 12)
    arr = np.frombuffer(binc, dtype=np.uint8, count=a['count'] * stride, offset=start).reshape(a['count'], stride)[:, :12].copy().view(np.float32).reshape(-1, 3)
    t = np.array(n.get('translation', [0, 0, 0]))
    verts[n['name']] = arr + t
    centers[n['name']] = t

# (organ, target x, target y, tolerance x, tolerance y)
queries = [
    ('right_kidney', -0.40, 0.95, 0.05, 0.08),
    ('left_kidney', 0.40, 1.0, 0.05, 0.08),
    ('renal_arteries', 0.14, 0.76, 0.05, 0.06),
    ('renal_veins', -0.14, 0.66, 0.05, 0.06),
    ('aorta', 0.04, 1.1, 0.04, 0.08),
    ('inferior_vena_cava', -0.07, 0.95, 0.04, 0.08),
    ('ureters', 0.2, -0.1, 0.04, 0.1),
    ('urinary_bladder', 0.0, -0.68, 0.05, 0.05),
    ('urethra', 0.0, -1.1, 0.05, 0.1),
]
for name, tx, ty, dx, dy in queries:
    v = verts[name]
    m = (np.abs(v[:, 0] - tx) < dx) & (np.abs(v[:, 1] - ty) < dy)
    if not m.any():
        print(name, 'NO MATCH; bbox', v.min(0).round(3), v.max(0).round(3))
        continue
    sel = v[m]
    p = sel[np.argmax(sel[:, 2])]
    c = centers[name]
    print(f"{name:20s} frontPoint world={p.round(3)} local_pin={(p - c).round(3)} bbox_min={v.min(0).round(3)} bbox_max={v.max(0).round(3)}")
