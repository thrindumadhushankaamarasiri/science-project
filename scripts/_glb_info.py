import json, struct, sys

def load(path):
    with open(path, 'rb') as f:
        data = f.read()
    magic, ver, length = struct.unpack('<4sII', data[:12])
    off = 12
    js = None
    bin_chunk = None
    while off < length:
        clen, ctype = struct.unpack('<II', data[off:off+8])
        chunk = data[off+8:off+8+clen]
        if ctype == 0x4E4F534A:
            js = json.loads(chunk)
        elif ctype == 0x004E4942:
            bin_chunk = chunk
        off += 8 + clen
    return js, bin_chunk

js, _ = load(sys.argv[1])
meshes = js['meshes']
acc = js['accessors']
for n in js['nodes']:
    if 'mesh' in n:
        m = meshes[n['mesh']]
        a = acc[m['primitives'][0]['attributes']['POSITION']]
        mn, mx = a['min'], a['max']
        t = n.get('translation', [0, 0, 0])
        sz = [round(mx[i]-mn[i], 3) for i in range(3)]
        print(f"{n['name']:20s} pos={[round(x,3) for x in t]} localMin={[round(x,3) for x in mn]} localMax={[round(x,3) for x in mx]} size={sz} rot={n.get('rotation')} scale={n.get('scale')}")
