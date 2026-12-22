"""Renders one artefact.

    blender -b -P art/blender/render.py -- <slug> <output folder> [size] [samples] [--loop frames]

A still goes to <output>/<slug>.png. With --loop every frame goes to
<output>/<slug>/0000.png and so on; the artefact then needs animate(state, t),
where t runs from 0 to 1 and frame 0 must follow the last one without a jump.
"""

import importlib
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import bpy  # noqa: E402

import studio  # noqa: E402

args = sys.argv[sys.argv.index("--") + 1 :]
frames = 0
if "--loop" in args:
    at = args.index("--loop")
    frames = int(args[at + 1])
    args = args[:at]
slug, out = args[0], os.path.abspath(args[1])
size = int(args[2]) if len(args) > 2 else 1600
samples = int(args[3]) if len(args) > 3 else 256

scene = studio.reset(size, samples)
# File names cannot contain "-" to be importable, slugs do
artefact = importlib.import_module("artefacts." + slug.replace("-", "_"))
state = artefact.build(studio)

started = time.time()
if frames:
    for frame in range(frames):
        artefact.animate(state, frame / frames)
        scene.render.filepath = os.path.join(out, slug, f"{frame:04d}.png")
        bpy.ops.render.render(write_still=True)
else:
    scene.render.filepath = os.path.join(out, slug + ".png")
    bpy.ops.render.render(write_still=True)
print(f"DONE {slug} in {time.time() - started:.1f}s")
