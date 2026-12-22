"""Direct current: a bulb on a cable. The current never changes, so the light is steady and only the lamp swings."""

import math

import bpy
import numpy as np

AZIMUTH = -24
CEILING = 0.98  # the lamp hangs from here
SWING = math.radians(4)

# Heights below are measured down from the ceiling, the lamp swings around that point
CAP, THREAD, NECK, GLOBE = -0.23, -0.36, -0.61, -1.33
GLOBE_RADIUS, NECK_RADIUS = 0.61, 0.165


def _bulb_profile(thickness):
    """Outside of the glass from the neck down to the bottom, and back up along the inside."""
    # From the neck the glass bends outwards and meets the globe 38 degrees above its equator
    a = math.radians(38)
    start = np.array([NECK_RADIUS, NECK + 0.05])
    end = np.array([GLOBE_RADIUS * math.cos(a), GLOBE + GLOBE_RADIUS * math.sin(a)])
    handles = start - [0, 0.20], end - 0.17 * np.array([math.sin(a), -math.cos(a)])
    u = np.linspace(0, 1, 40)[:, None]
    shoulder = (1 - u) ** 3 * start + 3 * u * (1 - u) ** 2 * handles[0] + 3 * u**2 * (1 - u) * handles[1] + u**3 * end
    b = np.linspace(a, -math.pi / 2, 90)[1:]
    globe = np.column_stack([GLOBE_RADIUS * np.cos(b), GLOBE + GLOBE_RADIUS * np.sin(b)])
    outside = np.concatenate([shoulder, globe])

    along = np.gradient(outside, axis=0)
    inwards = np.column_stack([along[:, 1], -along[:, 0]]) / np.linalg.norm(along, axis=1, keepdims=True)
    inside = outside + thickness * inwards
    inside[-1, 0] = outside[-1, 0] = 0
    return [tuple(p) for p in (*outside, *inside[::-1], outside[0])]


def _thread(top, bottom, radius, mat, pitch=0.062, depth=0.013):
    """Edison screw. Its thread is round, so a sine wave running around the cylinder is all it takes."""
    turns, rows = 160, 140
    angle, z = np.meshgrid(np.arange(turns) / turns * 2 * math.pi, np.linspace(top, bottom, rows))
    fade = np.clip(np.minimum(top - z, z - bottom) / pitch, 0, 1)
    r = radius + depth * fade * np.sin(2 * math.pi * z / pitch - angle)
    verts = np.stack([r * np.cos(angle), r * np.sin(angle), z], axis=-1).reshape(-1, 3)
    faces = [
        (row * turns + i, (row + 1) * turns + i, (row + 1) * turns + (i + 1) % turns, row * turns + (i + 1) % turns)
        for row in range(rows - 1)
        for i in range(turns)
    ]
    mesh = bpy.data.meshes.new("Thread")
    mesh.from_pydata(verts.tolist(), [], faces)
    obj = bpy.data.objects.new("Thread", mesh)
    bpy.context.collection.objects.link(obj)
    mesh.materials.append(mat)
    mesh.shade_smooth()
    return obj


def _hot_wire(s):
    """Steady green light, a bit darker towards the edges of the wire: otherwise the coil looks like a flat zigzag."""
    mat = bpy.data.materials.new("Filament")
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    nodes.clear()
    out = nodes.new("ShaderNodeOutputMaterial")
    emission = nodes.new("ShaderNodeEmission")
    emission.inputs["Color"].default_value = (*s.GREEN, 1)
    edge = nodes.new("ShaderNodeLayerWeight")
    shade = nodes.new("ShaderNodeMapRange")
    shade.inputs["To Min"].default_value = 1.25
    shade.inputs["To Max"].default_value = 0.2
    links.new(edge.outputs["Facing"], shade.inputs["Value"])
    links.new(shade.outputs[0], emission.inputs["Strength"])
    links.new(emission.outputs[0], out.inputs[0])
    return mat


def _filament(ends, sag, radius=0.034, turns=11, steps=30):
    """A coil along a slightly hanging arc between the two supports."""
    points = []
    for i in range(turns * steps + 1):
        u = i / (turns * steps)
        x = ends[0] + (ends[1] - ends[0]) * u
        hang = -4 * sag * u * (1 - u)
        slope = math.atan2(-4 * sag * (1 - 2 * u), ends[1] - ends[0])
        a = 2 * math.pi * turns * u
        up = radius * math.cos(a)
        points.append((x - up * math.sin(slope), radius * math.sin(a), hang + up * math.cos(slope)))
    return points


def build(s):
    s.camera(azimuth=AZIMUTH, elevation=12, fit=0.97)
    s.lights(azimuth=AZIMUTH, green=0.5, key=1.0)

    # The lamp is built in the XZ plane, which the group turns towards the camera
    bulb = s.lathe(_bulb_profile(0.024), s.glass(), steps=256)
    screw = _thread(THREAD, NECK, 0.180, s.chrome())
    collar = s.bevel(s.lathe([(0.165, NECK + 0.03), (0.196, NECK + 0.03), (0.182, NECK - 0.03), (0.165, NECK - 0.03), (0.165, NECK + 0.03)], s.chrome()), 0.006)
    anodised = s._principled("Anodised", **{"Base Color": (0.28, 0.295, 0.285, 1), "Metallic": 1.0, "Roughness": 0.3})
    cap = s.bevel(s.lathe([(0, CAP), (0.05, CAP), (0.06, CAP - 0.05), (0.15, CAP - 0.09), (0.205, CAP - 0.13), (0.205, THREAD - 0.02), (0, THREAD - 0.02)], anodised), 0.012)

    # Two wires, because a circuit has to be closed
    cable = []
    for side in (0, math.pi):
        turns = [side + 2 * math.pi * 3 * i / 100 for i in range(101)]
        cable.append(s.tube([(0.016 * math.cos(a), 0.016 * math.sin(a), (CAP - 0.02) * i / 100) for i, a in enumerate(turns)], 0.017, s.black_chrome()))

    stem = s.lathe([(0, NECK + 0.02), (0.13, NECK + 0.02), (0.06, NECK - 0.12), (0.045, NECK - 0.20), (0.045, NECK - 0.32), (0.055, NECK - 0.36), (0.04, NECK - 0.40), (0, NECK - 0.41)], s.glass())
    height, reach = GLOBE + 0.10, 0.25
    supports = []
    for side in (-1, 1):
        path = [(0.022, NECK + 0.05), (0.022, NECK - 0.10), (0.022, NECK - 0.30), (0.024, NECK - 0.40), (0.06, NECK - 0.46), (0.17, height + 0.07), (reach, height + 0.02), (reach, height)]
        supports.append(s.tube([(side * x, 0, z) for x, z in path], 0.012, s.chrome()))
    coil = s.tube([(x, y, height + z) for x, y, z in _filament((-reach, reach), 0.10)], 0.010, _hot_wire(s))

    lamp = s.group(bulb, screw, collar, cap, *cable, stem, *supports, coil)
    lamp.location = (0, 0, CEILING)
    s.cylinder((0, 0, CEILING - 0.03), (0, 0, CEILING + 0.03), 0.15, s.black_chrome(), 0.015)

    state = {"lamp": lamp}
    animate(state, 0)
    return state


def animate(state, t):
    # A sine, so the loop starts with the lamp hanging straight
    state["lamp"].rotation_euler = (0, SWING * math.sin(2 * math.pi * t), math.radians(AZIMUTH))
