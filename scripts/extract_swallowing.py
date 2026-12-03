"""
Standalone Blender CLI script to extract Figure 6.3 (Epiglottis & Swallowing Mechanism)
from Z-Anatomy's Startup.blend into public/models/swallowing_epiglottis.glb.

Does NOT modify any existing models (digestive_system.glb / respiratory_system.glb).

Key anatomical features baked at export:
  - Trims Oesophagus cleanly at Z >= 1.355 to match the Trachea neck/upper-chest frame.
  - Creates a clean sagittal cutaway on the Pharynx (+X half removed) so side-profile
    view (+X camera looking left, matching Figure 6.3) sees directly inside the throat.
  - Sets anatomical HINGE PIVOTS on:
      * epiglottis  -> bottom-front stalk (petiolus), so rotation.x folds it smoothly over trachea.
      * soft_palate -> front attachment edge, so rotation.x lifts the uvula/back tip up to seal nose.
"""

import argparse
import os
import sys
import bpy
import bmesh
from mathutils import Vector


Z_CLIP_MIN = 1.355

SWALLOWING_GROUPS = {
    "nasal_cavity": {
        "exact": ["Mucosa of nasal cavity"],
        "color": (0.82, 0.44, 0.50, 1.0),
        "roughness": 0.42,
        "cutaway_x": False,
        "pivot_mode": "center",
    },
    "soft_palate": {
        "exact": ["Soft palate", "Uvula of palate"],
        "color": (0.78, 0.34, 0.42, 1.0),
        "roughness": 0.38,
        "cutaway_x": False,
        "pivot_mode": "palate_hinge",
    },
    "tongue": {
        "exact": ["Tongue"],
        "color": (0.85, 0.43, 0.47, 1.0),
        "roughness": 0.40,
        "cutaway_x": False,
        "pivot_mode": "center",
    },
    "pharynx": {
        "exact": ["Nasopharynx", "Oropharynx", "Laryngopharynx"],
        "color": (0.88, 0.62, 0.68, 1.0),
        "roughness": 0.48,
        "cutaway_x": True,  # Remove +X half so side profile reveals Epiglottis & Bolus inside!
        "pivot_mode": "center",
    },
    "epiglottis": {
        "exact": ["Epiglottis"],
        "color": (0.88, 0.56, 0.16, 1.0),  # Warm distinct cartilage amber-gold so students spot it immediately
        "roughness": 0.34,
        "cutaway_x": False,
        "pivot_mode": "epiglottis_hinge",
    },
    "larynx_trachea": {
        "exact": ["Thyroid cartilage", "Cricoid cartilage", "Trachea"],
        "color": (0.72, 0.82, 0.90, 1.0),
        "roughness": 0.36,
        "cutaway_x": False,
        "pivot_mode": "center",
    },
    "oesophagus": {
        "exact": ["Oesophagus"],
        "color": (0.80, 0.38, 0.42, 1.0),
        "roughness": 0.42,
        "cutaway_x": False,
        "pivot_mode": "center",
    },
}


def make_pbr_material(name, rgba, roughness):
    mat = bpy.data.materials.new(name=f"mat_swal_{name}")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = rgba
        bsdf.inputs["Roughness"].default_value = roughness
        if "Coat Weight" in bsdf.inputs:
            bsdf.inputs["Coat Weight"].default_value = 0.25
        if "Coat Roughness" in bsdf.inputs:
            bsdf.inputs["Coat Roughness"].default_value = 0.28
    return mat


def bake_evaluated_mesh(obj, depsgraph):
    eval_obj = obj.evaluated_get(depsgraph)
    try:
        m = bpy.data.meshes.new_from_object(
            eval_obj, preserve_all_data_layers=False, depsgraph=depsgraph
        )
    except RuntimeError:
        return None
    if m is None or len(m.vertices) == 0:
        if m:
            bpy.data.meshes.remove(m)
        return None
    m.transform(eval_obj.matrix_world)
    return m


def clip_mesh_bmesh(mesh, z_min=None, cutaway_pos_x=False):
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bm.verts.ensure_lookup_table()

    to_delete = []
    for v in bm.verts:
        if z_min is not None and v.co.z < z_min:
            to_delete.append(v)
        elif cutaway_pos_x and v.co.x > 0.002:
            to_delete.append(v)

    if to_delete:
        bmesh.ops.delete(bm, geom=to_delete, context="VERTS")

    bm.to_mesh(mesh)
    bm.free()
    mesh.update()


def merge_meshes(mesh_list, name):
    verts = []
    faces = []
    offset = 0
    for m in mesh_list:
        for v in m.vertices:
            verts.append((v.co.x, v.co.y, v.co.z))
        for p in m.polygons:
            faces.append(tuple(idx + offset for idx in p.vertices))
        offset += len(m.vertices)

    combined = bpy.data.meshes.new(name=f"mesh_swal_{name}")
    combined.from_pydata(verts, [], faces)
    combined.update()
    for poly in combined.polygons:
        poly.use_smooth = True
    return combined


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
    depsgraph = bpy.context.evaluated_depsgraph_get()

    export_col = bpy.data.collections.new("Export_Swallowing")
    bpy.context.scene.collection.children.link(export_col)

    created = []
    all_min = Vector((1e9, 1e9, 1e9))
    all_max = Vector((-1e9, -1e9, -1e9))

    print("\n=== Extracting Figure 6.3 Swallowing & Epiglottis Model ===")
    for part_id, spec in SWALLOWING_GROUPS.items():
        baked = []
        for exact_name in spec["exact"]:
            src = bpy.data.objects.get(exact_name)
            if not src:
                print(f"  [WARN] Missing source object: {exact_name}")
                continue
            m = bake_evaluated_mesh(src, depsgraph)
            if m is not None:
                clip_mesh_bmesh(
                    m,
                    z_min=Z_CLIP_MIN,
                    cutaway_pos_x=spec["cutaway_x"],
                )
                if len(m.vertices) > 0:
                    baked.append(m)
                else:
                    bpy.data.meshes.remove(m)

        if not baked:
            print(f"  [WARN] No geometry left for {part_id}")
            continue

        merged = merge_meshes(baked, part_id)
        for m in baked:
            bpy.data.meshes.remove(m)

        mat = make_pbr_material(part_id, spec["color"], spec["roughness"])
        merged.materials.append(mat)

        new_obj = bpy.data.objects.new(part_id, merged)
        export_col.objects.link(new_obj)
        created.append((part_id, new_obj, spec["pivot_mode"]))

        for v in merged.vertices:
            all_min.x = min(all_min.x, v.co.x)
            all_min.y = min(all_min.y, v.co.y)
            all_min.z = min(all_min.z, v.co.z)
            all_max.x = max(all_max.x, v.co.x)
            all_max.y = max(all_max.y, v.co.y)
            all_max.z = max(all_max.z, v.co.z)

        print(f"  [OK] {part_id:16s} | verts={len(merged.vertices):5d} | faces={len(merged.polygons):5d}")

    center = (all_min + all_max) * 0.5
    size = all_max - all_min
    scale_factor = 2.2 / max(size.z, 1e-5)

    print(f"  System bounds size={tuple(round(c, 4) for c in size)}, scale={scale_factor:.4f}")
    print("  === Final Three.js Coordinates (X=right, Y=up, Z=front) ===")

    export_objs = []
    for part_id, obj, pivot_mode in created:
        mesh = obj.data
        xs, ys, zs = [], [], []
        for v in mesh.vertices:
            v.co = (v.co - center) * scale_factor
            xs.append(v.co.x)
            ys.append(v.co.y)
            zs.append(v.co.z)

        if pivot_mode == "epiglottis_hinge":
            # Hinge at bottom-front base of epiglottis (min Z, min Y in Blender = min Y, max Z in Three.js)
            pivot = Vector((
                (min(xs) + max(xs)) * 0.5,
                min(ys) + (max(ys) - min(ys)) * 0.15,
                min(zs) + (max(zs) - min(zs)) * 0.08,
            ))
        elif pivot_mode == "palate_hinge":
            # Hinge at front edge of soft palate (min Y, upper Z in Blender)
            pivot = Vector((
                (min(xs) + max(xs)) * 0.5,
                min(ys) + (max(ys) - min(ys)) * 0.08,
                (min(zs) + max(zs)) * 0.5,
            ))
        else:
            pivot = Vector((
                (min(xs) + max(xs)) * 0.5,
                (min(ys) + max(ys)) * 0.5,
                (min(zs) + max(zs)) * 0.5,
            ))

        for v in mesh.vertices:
            v.co -= pivot
        mesh.update()
        obj.location = pivot
        export_objs.append(obj)

        # Print Three.js Y-up coords: (X, Z, -Y)
        three_pos = (round(pivot.x, 3), round(pivot.z, 3), round(-pivot.y, 3))
        three_bounds_y = (round(min(zs), 3), round(max(zs), 3))
        three_bounds_z = (round(-max(ys), 3), round(-min(ys), 3))
        print(f"  {part_id:16s} | pivot3={three_pos} | Y={three_bounds_y} | Z(front+)={three_bounds_z}")

    bpy.ops.object.select_all(action="DESELECT")
    for obj in export_objs:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = export_objs[0]

    os.makedirs(out_dir, exist_ok=True)
    out_path = os.path.join(out_dir, "swallowing_epiglottis.glb")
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
