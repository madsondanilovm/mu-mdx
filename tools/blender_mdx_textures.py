"""Build the MDX texture pack in Blender from the installed Upscaled 1024 pack.

Run Blender in background mode with --python tools/blender_mdx_textures.py.
The source manifest retains the original texture labels and dimensions.
"""
import json
from pathlib import Path

import bpy
import numpy as np

root = Path(__file__).resolve().parents[1]
source = root / "public/packs/upscaled-1024"
target = root / "public/packs/mdx-atelier"
target.mkdir(parents=True, exist_ok=True)
manifest = json.loads((source / "pack.json").read_text(encoding="utf-8"))
categories = {"Monster", "NPC", "Player", "Item", "Skill", "Effect"}
textures = {}
bpy.context.scene.render.image_settings.quality = 90
for label, filename in manifest["textures"].items():
    if label.split("/")[0] not in categories:
        continue
    dest = target / filename
    dest.parent.mkdir(parents=True, exist_ok=True)
    image = bpy.data.images.load(str(source / filename), check_existing=False)
    try:
        image.colorspace_settings.name = "Non-Color"
        width, height = image.size
        pixels = np.empty(width * height * 4, dtype=np.float32)
        image.pixels.foreach_get(pixels)
        rgba = pixels.reshape(height, width, 4)
        rgb = rgba[:, :, :3]
        # Gentle local contrast, leaving the source alpha unchanged.
        neighbors = (np.roll(rgb, 1, 0) + np.roll(rgb, -1, 0)
                     + np.roll(rgb, 1, 1) + np.roll(rgb, -1, 1)) * 0.25
        rgb[:] = np.clip(rgb + 0.22 * (rgb - neighbors), 0, 1)
        image.pixels.foreach_set(pixels)
        image.filepath_raw = str(dest)
        image.file_format = "WEBP"
        image.save()
        textures[label] = filename
    finally:
        bpy.data.images.remove(image)
result = {"id": "mdx-atelier", "name": "MDX Atelier", "textures": textures}
(target / "pack.json").write_text(json.dumps(result, separators=(",", ":")), encoding="utf-8")
index_path = root / "public/packs/index.json"
index = json.loads(index_path.read_text(encoding="utf-8"))
index["packs"] = [p for p in index["packs"] if p["id"] != "mdx-atelier"]
index["packs"].insert(0, {"id": "mdx-atelier", "name": "MDX Atelier",
                         "textures": len(textures),
                         "bytes": sum(p.stat().st_size for p in target.rglob("*") if p.is_file())})
index_path.write_text(json.dumps(index, indent=2) + "\n", encoding="utf-8")
print("MDX texture pack complete:", len(textures), flush=True)
