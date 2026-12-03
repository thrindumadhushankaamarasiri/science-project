"""
Standalone Blender CLI script to extract aligned Muscular Body Layers for:
  - public/models/digestive_muscles.glb   (aligned 1:1 with digestive_system.glb)
  - public/models/respiratory_muscles.glb (aligned 1:1 with respiratory_system.glb)

Splits muscles cleanly along the coronal plane into TWO toggleable meshes:
  - muscles_back_half  (posterior torso, shoulders, back of neck/head -> open-front cutaway!)
  - muscles_front_half (anterior chest/pectorals, abdominal wall, front neck/face -> full body!)

Uses safe pure-Python world-space polygon filtering (zero bmesh crash in Blender 5.1).
Does NOT modify any existing .glb models.
"""

import argparse
import os
import sys
import bpy
from mathutils import Vector

# Exact same source groups as scripts/extract_models.py so center & scale match 100.000%
DIGESTIVE_REF_GROUPS = {
    "mouth": (
        ["Tongue", "Gingiva", "Soft palate", "Uvula of palate", "Epiglottis", "Oropharynx", "Laryngopharynx"],
        [
            "Upper medial incisor", "Upper lateral incisor", "Upper canine",
            "Upper first premolar", "Upper second premolar", "Upper first molar tooth", "Upper second molar tooth",
            "Lower medial incisor", "Lower lateral incisor", "Lower canine",
            "Lower first premolar", "Lower second premolar", "Lower first molar tooth", "Lower second molar tooth",
        ],
    ),
    "salivary_glands": (
        [
            "Parotid gland.l", "Parotid gland.r", "(Accessory parotid gland).l", "(Accessory parotid gland).r",
            "Parotid duct.l", "Parotid duct.r", "Submandibular gland.l", "Submandibular gland.r",
            "Submandibular duct.l", "Submandibular duct.r", "Sublingual gland.l", "Sublingual gland.r",
        ],
        [],
    ),
    "oesophagus": (["Oesophagus"], []),
    "stomach": (["Stomach"], []),
    "liver": (["Liver"], []),
    "gallbladder": (["Gallbladder", "Bile duct"], []),
    "pancreas": (["Pancreas", "Pancreatic duct", "Accessory pancreatic duct"], []),
    "small_intestine": (["Duodenum", "Jejunum"], []),
    "large_intestine": (
        [
            "Ascending colon", "Transverse colon", "Descending colon", "Sigmoid colon",
            "Vermiform appendix", "Free taenia", "Mesocolic taenia", "Omental taenia",
            "External anal sphincter.l", "External anal sphincter.r",
        ],
        [],
    ),
}

RESPIRATORY_REF_GROUPS = {
    "nasal_cavity": (["Mucosa of nasal cavity", "Nasopharynx"], []),
    "larynx": (["Thyroid cartilage", "Epiglottis", "Laryngopharynx"], []),
    "trachea": (["Trachea"], []),
    "bronchi": (
        [
            "Left main bronchus", "Right main bronchus",
            "Left superior lobar bronchus", "Left inferior lobar bronchus",
            "Right superior lobar bronchus", "Right inferior lobar bronchus",
            "Middle lobar bronchus.r", "Intermediate bronchus.r",
            "(Anteromedial basal segmental bronchus of left lung)",
        ],
        [
            "Apical segmental bronchus", "Apicoposterior segmental bronchus", "Posterior segmental bronchus",
            "Anterior segmental bronchus", "Lateral segmental bronchus", "Medial segmental bronchus",
            "Superior lingular segmental bronchus", "Inferior lingular segmental bronchus",
            "Superior segmental bronchus", "Medial basal segmental bronchus",
            "Anterior basal segmental bronchus", "Lateral basal segmental bronchus", "Posterior basal segmental bronchus",
        ],
    ),
    "right_lung": (["Superior lobe of right lung", "Middle lobe of right lung", "Inferior lobe of right lung"], []),
    "left_lung": (["Superior lobe of left lung", "Inferior lobe of left lung"], []),
}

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
    "sphincter",
)


def compute_reference_transform(ref_groups, target_height):
    """Reproduce exact center, scale_factor, and world Z bounds of extract_models.py."""
    depsgraph = bpy.context.evaluated_depsgraph_get()
    all_min = Vector((1e9, 1e9, 1e9))
    all_max = Vector((-1e9, -1e9, -1e9))

    for _, (exact_list, prefix_list) in ref_groups.items():
        exact_set = set(exact_list)
        prefixes = tuple(prefix_list)
        seen = set()
        for obj in bpy.data.objects:
            if obj.name in seen or obj.type not in ("MESH", "CURVE"):
                continue
            if obj.name.endswith(".j") or obj.name.endswith(".t"):
                continue
            if not (obj.name in exact_set or (prefixes and obj.name.startswith(prefixes))):
                continue
            seen.add(obj.name)
            ev = obj.evaluated_get(depsgraph)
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
                all_min.x = min(all_min.x, co.x)
                all_min.y = min(all_min.y, co.y)
                all_min.z = min(all_min.z, co.z)
                all_max.x = max(all_max.x, co.x)
                all_max.y = max(all_max.y, co.y)
                all_max.z = max(all_max.z, co.z)
            bpy.data.meshes.remove(m)

    center = (all_min + all_max) * 0.5
    size = all_max - all_min
    scale_factor = target_height / max(size.z, 1e-5)
    return center, scale_factor, all_min, all_max


def append_filtered_polygons(
    src_obj, ref_center, ref_scale, z_min, z_max, x_abs_max, y_min, y_max, out_verts, out_faces
):
    mesh = src_obj.data
    mat_w = src_obj.matrix_world
    world_verts = [mat_w @ v.co for v in mesh.vertices]

    local_remap = {}
    added = 0

    for poly in mesh.polygons:
        v_indices = poly.vertices
        keep = True
        for vi in v_indices:
            co = world_verts[vi]
            if (
                co.z < z_min
                or co.z > z_max
                or abs(co.x) > x_abs_max
                or co.y < y_min
                or co.y > y_max
            ):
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
        added += 1

    return added


def make_muscle_material(tag):
    mat = bpy.data.materials.new(name=f"mat_{tag}_muscles")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (0.65, 0.21, 0.19, 1.0)
        bsdf.inputs["Roughness"].default_value = 0.45
    return mat


def export_muscle_layer(system_tag, ref_groups, target_height, out_dir, z_pad_low, z_pad_high, x_abs_max, y_coronal_split):
    print(f"\n=== Extracting {system_tag}_muscles.glb ===")
    ref_center, ref_scale, ref_min, ref_max = compute_reference_transform(ref_groups, target_height)
    z_min = ref_min.z - z_pad_low
    z_max = ref_max.z + z_pad_high
    print(
        f"  Ref center={tuple(round(c,4) for c in ref_center)}, scale={ref_scale:.4f}, "
        f"clipZ=[{z_min:.3f},{z_max:.3f}], coronalY={y_coronal_split:.3f}"
    )

    musc_col = bpy.data.collections.get("4: Muscular system")
    if not musc_col:
        print("  [ERROR] '4: Muscular system' not found!")
        return

    back_verts, back_faces = [], []
    front_verts, front_faces = [], []
    matched = 0

    for obj in musc_col.all_objects:
        if obj.type != "MESH" or obj.data is None or len(obj.data.polygons) == 0:
            continue
        lname = obj.name.lower()
        if any(lname.endswith(s) for s in (".j", ".t", ".el", ".er", ".ol", ".or", ".g")):
            continue
        if any(frag in lname for frag in EXCLUDED_NAME_FRAGMENTS):
            continue

        bb = [obj.matrix_world @ Vector(corner) for corner in obj.bound_box]
        oz_min = min(v.z for v in bb)
        oz_max = max(v.z for v in bb)
        ox_min = min(v.x for v in bb)
        ox_max = max(v.x for v in bb)
        if oz_max < z_min or oz_min > z_max or ox_min > x_abs_max or ox_max < -x_abs_max:
            continue

        # In Blender: +Y is posterior/back, -Y is anterior/front!
        fb = append_filtered_polygons(
            obj, ref_center, ref_scale, z_min, z_max, x_abs_max, y_coronal_split - 0.004, 1.0, back_verts, back_faces
        )
        ff = append_filtered_polygons(
            obj, ref_center, ref_scale, z_min, z_max, x_abs_max, -1.0, y_coronal_split + 0.004, front_verts, front_faces
        )
        if fb > 0 or ff > 0:
            matched += 1

    print(f"  Matched muscles={matched} | back_faces={len(back_faces)} | front_faces={len(front_faces)}")

    export_col = bpy.data.collections.new(f"Export_{system_tag}_Muscles")
    bpy.context.scene.collection.children.link(export_col)
    mat = make_muscle_material(system_tag)
    export_objs = []

    for half_name, verts, faces in [
        ("muscles_back_half", back_verts, back_faces),
        ("muscles_front_half", front_verts, front_faces),
    ]:
        if not faces:
            continue
        mesh = bpy.data.meshes.new(name=f"mesh_{system_tag}_{half_name}")
        mesh.from_pydata(verts, [], faces)
        mesh.update()
        for p in mesh.polygons:
            p.use_smooth = True
        mesh.materials.append(mat)

        obj = bpy.data.objects.new(half_name, mesh)
        export_col.objects.link(obj)

        # Smart decimation to keep each half crisp yet lightweight (~18k-22k tris -> ~0.8-1.1 MB total)
        if len(mesh.polygons) > 22000:
            dec = obj.modifiers.new(name="WebDecimate", type="DECIMATE")
            dec.ratio = 20000.0 / len(mesh.polygons)

        print(f"  [OK] {half_name:20s} | raw_verts={len(verts):6d} | raw_faces={len(faces):6d}")
        export_objs.append(obj)

    bpy.ops.object.select_all(action="DESELECT")
    for obj in export_objs:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = export_objs[0]

    os.makedirs(out_dir, exist_ok=True)
    out_path = os.path.join(out_dir, f"{system_tag}_muscles.glb")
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

    for obj in export_objs:
        m = obj.data
        bpy.data.objects.remove(obj, do_unlink=True)
        bpy.data.meshes.remove(m)
    bpy.data.collections.remove(export_col)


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

    # Digestive System: Pelvis up to Head (coronal cut Y = -0.005 separates front chest/abs cleanly from back torso!)
    export_muscle_layer(
        "digestive",
        DIGESTIVE_REF_GROUPS,
        target_height=2.6,
        out_dir=out_dir,
        z_pad_low=0.05,
        z_pad_high=0.14,
        x_abs_max=0.25,
        y_coronal_split=-0.005,
    )

    # Respiratory System: Lower ribcage/diaphragm up to Head (coronal cut Y = -0.005 opens anterior rib/chest wall!)
    export_muscle_layer(
        "respiratory",
        RESPIRATORY_REF_GROUPS,
        target_height=2.4,
        out_dir=out_dir,
        z_pad_low=0.07,
        z_pad_high=0.14,
        x_abs_max=0.25,
        y_coronal_split=-0.005,
    )


if __name__ == "__main__":
    main()
