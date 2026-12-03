"""
Blender CLI script to extract clean, web-ready 3D organ systems from Z-Anatomy's Startup.blend.

Usage:
    blender --background "<path-to>/Startup.blend" --python scripts/extract_models.py -- --out public/models

Exports:
    - digestive_system.glb   (9 O/L syllabus organ groups, individually named & centered)
    - respiratory_system.glb (6 O/L syllabus organ groups, individually named & centered)
"""

import argparse
import os
import sys
import bpy
from mathutils import Vector, Matrix


# Map of clean organ IDs -> (list of Z-Anatomy source object names or prefixes, RGBA color, roughness)
DIGESTIVE_GROUPS = {
    "mouth": {
        "exact": [
            "Tongue",
            "Gingiva",
            "Soft palate",
            "Uvula of palate",
            "Epiglottis",
            "Oropharynx",
            "Laryngopharynx",
        ],
        "prefixes": [
            "Upper medial incisor",
            "Upper lateral incisor",
            "Upper canine",
            "Upper first premolar",
            "Upper second premolar",
            "Upper first molar tooth",
            "Upper second molar tooth",
            "Lower medial incisor",
            "Lower lateral incisor",
            "Lower canine",
            "Lower first premolar",
            "Lower second premolar",
            "Lower first molar tooth",
            "Lower second molar tooth",
        ],
        "color": (0.86, 0.56, 0.58, 1.0),
        "roughness": 0.42,
    },
    "salivary_glands": {
        "exact": [
            "Parotid gland.l",
            "Parotid gland.r",
            "(Accessory parotid gland).l",
            "(Accessory parotid gland).r",
            "Parotid duct.l",
            "Parotid duct.r",
            "Submandibular gland.l",
            "Submandibular gland.r",
            "Submandibular duct.l",
            "Submandibular duct.r",
            "Sublingual gland.l",
            "Sublingual gland.r",
        ],
        "prefixes": [],
        "color": (0.93, 0.72, 0.46, 1.0),
        "roughness": 0.48,
    },
    "oesophagus": {
        "exact": ["Oesophagus"],
        "prefixes": [],
        "color": (0.84, 0.44, 0.46, 1.0),
        "roughness": 0.45,
    },
    "stomach": {
        "exact": ["Stomach"],
        "prefixes": [],
        "color": (0.86, 0.40, 0.42, 1.0),
        "roughness": 0.38,
    },
    "liver": {
        "exact": ["Liver"],
        "prefixes": [],
        "color": (0.50, 0.14, 0.13, 1.0),
        "roughness": 0.32,
    },
    "gallbladder": {
        "exact": ["Gallbladder", "Bile duct"],
        "prefixes": [],
        "color": (0.20, 0.56, 0.28, 1.0),
        "roughness": 0.34,
    },
    "pancreas": {
        "exact": ["Pancreas", "Pancreatic duct", "Accessory pancreatic duct"],
        "prefixes": [],
        "color": (0.92, 0.74, 0.34, 1.0),
        "roughness": 0.52,
    },
    "small_intestine": {
        "exact": ["Duodenum", "Jejunum"],
        "prefixes": [],
        "color": (0.88, 0.55, 0.48, 1.0),
        "roughness": 0.44,
    },
    "large_intestine": {
        "exact": [
            "Ascending colon",
            "Transverse colon",
            "Descending colon",
            "Sigmoid colon",
            "Vermiform appendix",
            "Free taenia",
            "Mesocolic taenia",
            "Omental taenia",
            "External anal sphincter.l",
            "External anal sphincter.r",
        ],
        "prefixes": [],
        "color": (0.72, 0.38, 0.36, 1.0),
        "roughness": 0.50,
    },
}


RESPIRATORY_GROUPS = {
    "nasal_cavity": {
        "exact": ["Mucosa of nasal cavity", "Nasopharynx"],
        "prefixes": [],
        "color": (0.88, 0.52, 0.56, 1.0),
        "roughness": 0.45,
    },
    "larynx": {
        "exact": ["Thyroid cartilage", "Epiglottis", "Laryngopharynx"],
        "prefixes": [],
        "color": (0.76, 0.80, 0.88, 1.0),
        "roughness": 0.40,
    },
    "trachea": {
        "exact": ["Trachea"],
        "prefixes": [],
        "color": (0.64, 0.78, 0.88, 1.0),
        "roughness": 0.38,
    },
    "bronchi": {
        "exact": [
            "Left main bronchus",
            "Right main bronchus",
            "Left superior lobar bronchus",
            "Left inferior lobar bronchus",
            "Right superior lobar bronchus",
            "Right inferior lobar bronchus",
            "Middle lobar bronchus.r",
            "Intermediate bronchus.r",
            "(Anteromedial basal segmental bronchus of left lung)",
        ],
        "prefixes": [
            "Apical segmental bronchus",
            "Apicoposterior segmental bronchus",
            "Posterior segmental bronchus",
            "Anterior segmental bronchus",
            "Lateral segmental bronchus",
            "Medial segmental bronchus",
            "Superior lingular segmental bronchus",
            "Inferior lingular segmental bronchus",
            "Superior segmental bronchus",
            "Medial basal segmental bronchus",
            "Anterior basal segmental bronchus",
            "Lateral basal segmental bronchus",
            "Posterior basal segmental bronchus",
        ],
        "color": (0.36, 0.74, 0.86, 1.0),
        "roughness": 0.36,
    },
    "right_lung": {
        "exact": [
            "Superior lobe of right lung",
            "Middle lobe of right lung",
            "Inferior lobe of right lung",
        ],
        "prefixes": [],
        "color": (0.86, 0.48, 0.54, 1.0),
        "roughness": 0.48,
    },
    "left_lung": {
        "exact": [
            "Superior lobe of left lung",
            "Inferior lobe of left lung",
        ],
        "prefixes": [],
        "color": (0.82, 0.44, 0.52, 1.0),
        "roughness": 0.48,
    },
}


def find_source_objects(spec):
    exact_set = set(spec["exact"])
    prefixes = tuple(spec["prefixes"])
    found = []
    seen = set()
    for obj in bpy.data.objects:
        if obj.name in seen:
            continue
        if obj.type not in ("MESH", "CURVE"):
            continue
        if obj.name.endswith(".j") or obj.name.endswith(".t"):
            continue
        if obj.name in exact_set or (prefixes and obj.name.startswith(prefixes)):
            found.append(obj)
            seen.add(obj.name)
    return found


def make_pbr_material(name, rgba, roughness):
    mat = bpy.data.materials.new(name=f"mat_{name}")
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    bsdf = nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = rgba
        bsdf.inputs["Roughness"].default_value = roughness
        if "Specular IOR Level" in bsdf.inputs:
            bsdf.inputs["Specular IOR Level"].default_value = 0.55
        if "Coat Weight" in bsdf.inputs:
            bsdf.inputs["Coat Weight"].default_value = 0.12
        if "Coat Roughness" in bsdf.inputs:
            bsdf.inputs["Coat Roughness"].default_value = 0.35
    return mat


def bake_evaluated_mesh(obj, depsgraph):
    """Convert any MESH or CURVE (with bevel/modifiers) into an independent world-space Mesh."""
    eval_obj = obj.evaluated_get(depsgraph)
    try:
        tmp_mesh = bpy.data.meshes.new_from_object(
            eval_obj,
            preserve_all_data_layers=False,
            depsgraph=depsgraph,
        )
    except RuntimeError:
        return None
    if tmp_mesh is None or len(tmp_mesh.vertices) == 0:
        if tmp_mesh:
            bpy.data.meshes.remove(tmp_mesh)
        return None

    # Bake world transform into vertices so joining multiple parts is exact
    tmp_mesh.transform(eval_obj.matrix_world)
    return tmp_mesh


def merge_meshes(mesh_list, name):
    """Combine multiple Blender Mesh datablocks into a single clean Mesh."""
    verts = []
    faces = []
    offset = 0
    for m in mesh_list:
        for v in m.vertices:
            verts.append((v.co.x, v.co.y, v.co.z))
        for p in m.polygons:
            faces.append(tuple(idx + offset for idx in p.vertices))
        offset += len(m.vertices)

    combined = bpy.data.meshes.new(name=f"mesh_{name}")
    combined.from_pydata(verts, [], faces)
    combined.update()
    # Smooth shading for organic look
    for poly in combined.polygons:
        poly.use_smooth = True
    return combined


def extract_system(system_name, groups_dict, out_dir, target_height=2.6):
    print(f"\n=== Extracting {system_name} ===")

    # Ensure all objects are temporarily visible in viewport so depsgraph evaluates curves & modifiers
    hidden_state = {}
    for col in bpy.data.collections:
        col.hide_viewport = False
    for obj in bpy.data.objects:
        hidden_state[obj.name] = obj.hide_viewport
        obj.hide_viewport = False

    bpy.context.view_layer.update()
    depsgraph = bpy.context.evaluated_depsgraph_get()

    export_col = bpy.data.collections.new(f"Export_{system_name}")
    bpy.context.scene.collection.children.link(export_col)

    created_objects = []
    all_min = Vector((1e9, 1e9, 1e9))
    all_max = Vector((-1e9, -1e9, -1e9))

    for organ_id, spec in groups_dict.items():
        sources = find_source_objects(spec)
        baked_meshes = []
        for src in sources:
            m = bake_evaluated_mesh(src, depsgraph)
            if m is not None:
                baked_meshes.append(m)

        if not baked_meshes:
            print(f"  [WARN] No geometry found for '{organ_id}'")
            continue

        merged = merge_meshes(baked_meshes, organ_id)
        for m in baked_meshes:
            bpy.data.meshes.remove(m)

        mat = make_pbr_material(organ_id, spec["color"], spec["roughness"])
        merged.materials.append(mat)

        new_obj = bpy.data.objects.new(organ_id, merged)
        export_col.objects.link(new_obj)
        created_objects.append(new_obj)

        for v in merged.vertices:
            all_min.x = min(all_min.x, v.co.x)
            all_min.y = min(all_min.y, v.co.y)
            all_min.z = min(all_min.z, v.co.z)
            all_max.x = max(all_max.x, v.co.x)
            all_max.y = max(all_max.y, v.co.y)
            all_max.z = max(all_max.z, v.co.z)

        print(f"  [OK] {organ_id:18s} | sources={len(sources):2d} | verts={len(merged.vertices):6d} | faces={len(merged.polygons):6d}")

    if not created_objects:
        print(f"[ERROR] Nothing exported for {system_name}")
        return

    # Normalize scale & center around (0, 0, 0) in Blender space (Z-up)
    # and set each organ's local pivot to its own geometric center so Three.js explode/focus is exact.
    center = (all_min + all_max) * 0.5
    size = all_max - all_min
    height = max(size.z, 1e-5)
    scale_factor = target_height / height

    print(f"  Bounds size={tuple(round(c, 3) for c in size)}, scale_factor={scale_factor:.4f}")

    for obj in created_objects:
        mesh = obj.data
        # Shift by system center and scale
        xs, ys, zs = [], [], []
        for v in mesh.vertices:
            v.co = (v.co - center) * scale_factor
            xs.append(v.co.x)
            ys.append(v.co.y)
            zs.append(v.co.z)

        # Compute organ's own bounding-box center as its local origin
        organ_center = Vector((
            (min(xs) + max(xs)) * 0.5,
            (min(ys) + max(ys)) * 0.5,
            (min(zs) + max(zs)) * 0.5,
        ))
        for v in mesh.vertices:
            v.co -= organ_center
        mesh.update()
        obj.location = organ_center

        # Optional light decimation only if a single organ exceeds 25k faces
        if len(mesh.polygons) > 25000:
            dec = obj.modifiers.new(name="WebDecimate", type="DECIMATE")
            dec.ratio = 20000.0 / len(mesh.polygons)

    # Select only our freshly created objects and export as GLB
    bpy.ops.object.select_all(action="DESELECT")
    for obj in created_objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = created_objects[0]

    os.makedirs(out_dir, exist_ok=True)
    out_path = os.path.join(out_dir, f"{system_name}.glb")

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

    # Cleanup temporary objects & collection so next export starts fresh
    for obj in created_objects:
        mesh = obj.data
        bpy.data.objects.remove(obj, do_unlink=True)
        bpy.data.meshes.remove(mesh)
    bpy.data.collections.remove(export_col)


def main():
    argv = sys.argv
    if "--" in argv:
        argv = argv[argv.index("--") + 1 :]
    else:
        argv = []

    parser = argparse.ArgumentParser()
    parser.add_argument("--out", default="public/models", help="Output directory for .glb models")
    args = parser.parse_args(argv)

    out_dir = os.path.abspath(args.out)
    extract_system("digestive_system", DIGESTIVE_GROUPS, out_dir, target_height=2.6)
    extract_system("respiratory_system", RESPIRATORY_GROUPS, out_dir, target_height=2.4)


if __name__ == "__main__":
    main()
