"""Hydrogen as Bohr drew it: a tiny nucleus, orbits with radii exactly like n squared
(1 : 4 : 9 : 16) and one electron, here on the fourth orbit."""

import math

import bpy
from mathutils import Matrix

AZIMUTH = 24
OUTER = 0.93
LEVELS = (1, 2, 3, 4)
TRAIL = math.radians(80)


def width(n):
    return 0.011 + 0.0145 * (n - 1)


def band(n, angles, grow=1.0):
    """Points (radius, z) on the cross-section of the n-th orbit: a flat, rounded ring like
    a wedding band lying down. Wide surfaces catch the light much better than a thin wire."""
    radius, w = OUTER * (n / 4) ** 2, grow * width(n)
    return [(radius + w * math.cos(a), 0.5 * w * math.sin(a)) for a in angles]


def trail(s, n, steps=200):
    """A streak of light on the ridge of the band, behind the electron. It gets narrower
    and fades out with the "age" stored in the mesh."""
    verts, ages, faces = [], [], []
    count = 13
    for i in range(steps + 1):
        turn = -TRAIL * i / steps
        half = math.radians(30) * (1 - i / steps) ** 0.7
        spread = [math.pi / 2 + half * (2 * j / (count - 1) - 1) for j in range(count)]
        verts += [(r * math.cos(turn), r * math.sin(turn), z) for r, z in band(n, spread, grow=1.03)]
        ages += [i / steps] * count
    for i in range(steps):
        for j in range(count - 1):
            a = i * count + j
            faces.append((a, a + 1, a + 1 + count, a + count))
    mesh = bpy.data.meshes.new("Trail")
    mesh.from_pydata(verts, [], faces)
    mesh.attributes.new("age", "FLOAT", "POINT").data.foreach_set("value", ages)

    mat = bpy.data.materials.new("Trail")
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    nodes.clear()
    age = nodes.new("ShaderNodeAttribute")
    age.attribute_name = "age"
    emission = nodes.new("ShaderNodeEmission")
    emission.inputs["Color"].default_value = (*s.GREEN, 1)
    fade = nodes.new("ShaderNodeMixShader")
    links.new(age.outputs["Fac"], fade.inputs[0])
    links.new(emission.outputs[0], fade.inputs[1])
    links.new(nodes.new("ShaderNodeBsdfTransparent").outputs[0], fade.inputs[2])
    out = nodes.new("ShaderNodeOutputMaterial")
    links.new(fade.outputs[0], out.inputs[0])

    mesh.materials.append(mat)
    mesh.shade_smooth()
    obj = bpy.data.objects.new("Trail", mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def build(s):
    s.camera(azimuth=AZIMUTH, elevation=26, fit=0.9, blur=0.3)
    s.lights(azimuth=AZIMUTH, green=0.08, key=1.3)

    nucleus = s.sphere((0, 0, 0), 0.036, s.chrome())
    around = [2 * math.pi * i / 48 for i in range(49)]
    orbits = [s.lathe(band(n, around), s.chrome(), steps=256) for n in LEVELS]
    # The electron rolls on the ridge of the band, so the band never cuts it in half
    electron = s.sphere((OUTER, 0, 0.5 * width(LEVELS[-1]) + 0.058), 0.06, s.glow(2))
    spin = s.group(electron, trail(s, LEVELS[-1]))

    # The whole plane leans, so the ellipses stretch along the diagonal and fill the square
    a = math.radians(AZIMUTH)
    right, towards_camera = (math.cos(a), math.sin(a), 0), (math.sin(a), -math.cos(a), 0)
    plane = s.group(nucleus, spin, *orbits)
    plane.matrix_world = Matrix.Rotation(math.radians(26), 4, towards_camera) @ Matrix.Rotation(math.radians(22), 4, right)

    state = {"spin": spin}
    animate(state, 0)
    return state


def animate(state, t):
    state["spin"].rotation_euler.z = math.radians(28) + 2 * math.pi * t
