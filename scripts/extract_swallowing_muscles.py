"""
Standalone Blender CLI script to extract the Head & Neck Muscular Body Layer
aligned 1:1 with public/models/swallowing_epiglottis.glb.

Uses pure-Python world-space polygon filtering (crash-safe in Blender 5.1) to export
public/models/swallowing_muscles.glb with TWO toggleable meshes:
  - muscles_right_half (X <= 0.002 in Blender: far side behind sagittal cutaway)
  - muscles_left_half  (X >= -0.002 in Blender: near viewer side for full muscular view)

Does NOT modify any existing .glb models.
"""

import argparse
import os
import sys
import bpy
from mathutils import Vector

Z_CLIP_MIN = 1.355
X_SPLIT = 0.002

SWALLOWING_REF_SPECS = [
    ("Mucosa of nasal cavity", False),
    ("Soft palate", False),
    ("Uvula of palate", False),
    ("Tongue", False),
    ("Nasopharynx", True),
    ("Oropharynx", True),
    ("Laryngopharynx", True),
    ("Epiglottis", False),
    ("Thyroid cartilage", False),
    ("Cricoid cartilage", False),
    ("Trachea", False),
    ("Oesophagus", False),
]

EXCLUDED_NAME_FRAGMENTS = (
    "fascia",
    "bursa",
    "sheath",
    "retinaculum",
    "aponeurosis",
    "ligament",
    "tendon",
    "pharyngeal constrictor",
    "tongue",
    "palate",
    "uvula",
    "vocal",
    "arytenoid",
    "crico",
    "thyroarytenoid",
)


def compute_swallowing_reference_transform():
    """Compute exact center & scale_factor matching swallowing_epiglottis.glb."""
    depsgraph = bpy.context.evaluated_depsgraph_get()
    all_min = Vector((1e9, 1e9, 1e9))
    all_max = Vector((-1e9, -1e9, -1e9))

    for exact_name, cutaway_x in SWALLOWING_REF_SPECS:
        src = bpy.data.objects.get(exact_name)
        if not src:
            continue
        ev = src.evaluated_get(depsgraph)
        try:
            m = bpy.data.meshes.new_from_object(
                ev, preserve_all_data_layers=False, depsgraph=depsgraph
            )
        except RuntimeError:
            continue
        if m is None:
            continue
        mat_w = ev.matrix_world
        for v in m.vertices:
            co = mat_w @ v.co
            if co.z < Z_CLIP_MIN:
                continue
            if cutaway_x and co.x > X_SPLIT:
                continue
            all_min.x = min(all_min.x, co.x)
            all_min.y = min(all_min.y, co.y)
            all_min.z = min(all_min.z, co.z)
            all_max.x = max(all_max.x, co.x)
            all_max.y = max(all_max.y, co.y)
            all_max.z = max(all_max.z, co.z)
        bpy.data.meshes.remove(m)

    center = (all_min + all_max) * 0.5
    size = all_max - all_min
    scale_factor = 2.2 / max(size.z, 1e-5)
    print(f"  Reference center={tuple(round(c, 5) for c in center)}, scale={scale_factor:.4f}")
    return center, scale_factor


def append_filtered_polygons(src_obj, ref_center, ref_scale, z_min, x_min, x_max, out_verts, out_faces):
    """Pure-Python world-space polygon clip & merge (zero bmesh mutation, 100% crash-safe)."""
    mesh = src_obj.data
    mat_w = src_obj.matrix_world
    world_verts = [mat_w @ v.co for v in mesh.vertices]

    local_remap = {}
    added_faces = 0

    for poly in mesh.polygons:
        v_indices = poly.vertices
        # Keep polygon if all its vertices stay within the clip box
        keep = True
        for vi in v_indices:
            co = world_verts[vi]
            if co.z < z_min or co.x < x_min or co.x > x_max:
                keep = False
                break
        if not keep:
            continue

        new_face = []
        for vi in v_indices:
            mapped = local_remap.get(vi)
            if mapped is None:
                co = (world_verts[vi] - ref_center) * ref_scale
                mapped = len(out_verts)
                out_verts.append((co.x, co.y, co.z))
                local_remap[vi] = mapped
            new_face.append(mapped)
        out_faces.append(tuple(new_face))
        added_faces += 1

    return added_faces


def make_muscle_material():
    mat = bpy.data.materials.new(name="mat_head_neck_muscles")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (0.65, 0.21, 0.19, 1.0)
        bsdf.inputs["Roughness"].default_value = 0.45
    return mat


def main():
    argv = sys.argv
    argv = argv[argv.index("--") + 1 :] if "--" in argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", default="public/models")
    args = parser.parse_args(argv)
    out_dir = os.path.abspath(args.out)

    for col in bpy.data.collections:
        col.hide_viewport = False
    for obj in bpy.data.objects:
        obj.hide_viewport = False
    bpy.context.view_layer.update()

    print("\n=== Extracting Head & Neck Muscular Body Layer for Figure 6.3 ===")
    ref_center, ref_scale = compute_swallowing_reference_transform()

    musc_col = bpy.data.collections.get("4: Muscular system")
    if not musc_col:
        print("[ERROR] Collection '4: Muscular system' not found!")
        return

    right_verts, right_faces = [], []
    left_verts, left_faces = [], []
    matched_muscles = 0

    for obj in musc_col.all_objects:
        if obj.type != "MESH" or obj.data is None or len(obj.data.polygons) == 0:
            continue
        lname = obj.name.lower()
        if any(lname.endswith(s) for s in (".j", ".t", ".el", ".er", ".ol", ".or", ".g")):
            continue
        if any(frag in lname for frag in EXCLUDED_NAME_FRAGMENTS):
            continue

        bb = [obj.matrix_world @ Vector(corner) for corner in obj.bound_box]
        zmax = max(v.z for v in bb)
        xmin = min(v.x for v in bb)
        xmax = max(v.x for v in bb)
        if zmax < 1.375 or xmin > 0.14 or xmax < -0.14:
            continue

        f_r = append_filtered_polygons(
            obj, ref_center, ref_scale, Z_CLIP_MIN, -0.14, X_SPLIT, right_verts, right_faces
        )
        f_l = append_filtered_polygons(
            obj, ref_center, ref_scale, Z_CLIP_MIN, -X_SPLIT, 0.14, left_verts, left_faces
        )
        if f_r > 0 or f_l > 0:
            matched_muscles += 1

    print(
        f"  Matched muscles={matched_muscles} | right_faces={len(right_faces)} | left_faces={len(left_faces)}"
    )

    export_col = bpy.data.collections.new("Export_Swallowing_Muscles")
    bpy.context.scene.collection.children.link(export_col)
    mat = make_muscle_material()
    export_objs = []

    for half_name, verts, faces in [
        ("muscles_right_half", right_verts, right_faces),
        ("muscles_left_half", left_verts, left_faces),
    ]:
        if not faces:
            continue
        mesh = bpy.data.meshes.new(name=f"mesh_{half_name}")
        mesh.from_pydata(verts, [], faces)
        mesh.update()
        for p in mesh.polygons:
            p.use_smooth = True
        mesh.materials.append(mat)

        obj = bpy.data.objects.new(half_name, mesh)
        export_col.objects.link(obj)

        # Light decimation only if very dense
        if len(mesh.polygons) > 22000:
            dec = obj.modifiers.new(name="WebDecimate", type="DECIMATE")
            dec.ratio = 18000.0 / len(mesh.polygons)

        print(f"  [OK] {half_name:20s} | verts={len(verts):6d} | faces={len(faces):6d}")
        export_objs.append(obj)

    bpy.ops.object.select_all(action="DESELECT")
    for obj in export_objs:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = export_objs[0]

    os.makedirs(out_dir, exist_ok=True)
    out_path = os.path.join(out_dir, "swallowing_muscles.glb")
    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_yup=True,
        export_materials="EXPORT",
        export_draco_mesh_compression_enable=False,
    )

    size_kb = os.path.getsize(out_path) / 1024.0
    print(f"  >>> Exported: {out_path} ({size_kb:.1f} KB)")


if __name__ == "__main__":
    main()
