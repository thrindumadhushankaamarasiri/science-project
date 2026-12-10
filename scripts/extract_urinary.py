"""
Blender CLI script to extract the Human Excretory (Urinary) System from Z-Anatomy's Startup.blend.

Usage:
    blender --background "<path-to>/Startup.blend" --python scripts/extract_urinary.py -- --out public/models

Exports (same conventions as extract_models.py / extract_system_muscles.py):
    - urinary_system.glb   (9 NIE Figure 6.12 organ groups, individually named & centered)
    - urinary_muscles.glb  (aligned 1:1 torso muscle layer: muscles_back_half / muscles_front_half)
"""

import argparse
import os
import sys

import bpy

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import extract_models as em  # noqa: E402
import extract_system_muscles as esm  # noqa: E402


# Textbook Figure 6.12 (මිනිසාගේ මූත්‍ර වාහිනී පද්ධතිය) structures -> Z-Anatomy source objects
URINARY_GROUPS = {
    "right_kidney": {
        "exact": ["Kidney.r", "Renal pelvis.r"],
        "prefixes": [],
        "color": (0.55, 0.17, 0.14, 1.0),
        "roughness": 0.34,
    },
    "left_kidney": {
        "exact": ["Kidney.l", "Renal pelvis.l"],
        "prefixes": [],
        "color": (0.55, 0.17, 0.14, 1.0),
        "roughness": 0.34,
    },
    "renal_arteries": {
        "exact": [
            "Right renal artery",
            "Left renal artery",
            "Anterior branch of renal artery.l",
            "Anterior branch of renal artery.r",
            "Posterior branch of renal artery.l",
            "Posterior branch of renal artery.r",
            "Intrarenal arteries of left kidney",
            "Intrarenal arteries of right kidney",
        ],
        "prefixes": [],
        "color": (0.82, 0.10, 0.12, 1.0),
        "roughness": 0.30,
    },
    "renal_veins": {
        "exact": [
            "Right renal vein",
            "Left renal vein",
            "Intrarenal veins of left kidney",
            "Intrarenal veins of right kidney",
        ],
        "prefixes": [],
        "color": (0.14, 0.30, 0.78, 1.0),
        "roughness": 0.30,
    },
    "aorta": {
        "exact": ["Abdominal aorta", "Common iliac artery.l", "Common iliac artery.r"],
        "prefixes": [],
        "color": (0.78, 0.08, 0.10, 1.0),
        "roughness": 0.30,
    },
    "inferior_vena_cava": {
        "exact": [
            "Inferior vena cava (abdominal part)",
            "Common iliac vein.l",
            "Common iliac vein.r",
        ],
        "prefixes": [],
        "color": (0.12, 0.26, 0.72, 1.0),
        "roughness": 0.30,
    },
    "ureters": {
        "exact": ["Ureter.l", "Ureter.r"],
        "prefixes": [],
        "color": (0.93, 0.76, 0.30, 1.0),
        "roughness": 0.36,
    },
    "urinary_bladder": {
        "exact": ["Urinary bladder"],
        "prefixes": [],
        "color": (0.86, 0.52, 0.48, 1.0),
        "roughness": 0.36,
    },
    "urethra": {
        "exact": ["Urethra"],
        "prefixes": [],
        "color": (0.92, 0.66, 0.36, 1.0),
        "roughness": 0.38,
    },
}

# Reference groups in the (exact, prefixes) format that extract_system_muscles.py expects
URINARY_REF_GROUPS = {
    organ_id: (spec["exact"], spec["prefixes"]) for organ_id, spec in URINARY_GROUPS.items()
}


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

    # 1) Organs (height-normalised to 2.6 like the digestive system)
    em.extract_system("urinary_system", URINARY_GROUPS, out_dir, target_height=2.6)

    # 2) Aligned torso muscle layer (lower back / flanks / pelvis; coronal split opens the front)
    bpy.context.view_layer.update()
    esm.export_muscle_layer(
        "urinary",
        URINARY_REF_GROUPS,
        target_height=2.6,
        out_dir=out_dir,
        z_pad_low=0.07,
        z_pad_high=0.12,
        x_abs_max=0.25,
        y_coronal_split=-0.005,
    )


if __name__ == "__main__":
    main()
