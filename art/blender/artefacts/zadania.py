"""Cover of the task lists: blank sheets in a binder clip, with three boxes to
tick. The green light is the tick in the first box."""

import math

import bpy
from mathutils import Vector

AZIMUTH, ELEVATION = -24, 50
FIT = 0.94
TARGET = (0.02, -0.21, -0.11)
KEY, RIM = 0.4, 0.12
LAMP, WATTS, LAMP_SIZE = (-0.2, 1.35, 0.75), 8, 0.45
GLOW = 8
WIDTH, LENGTH = 1.2, 1.7  # A4 proportions
SHEET = 0.006  # thickness of one sheet
PAPER = (0.42, 0.395, 0.375)
FAN = (-3, 2.2, -1.4, 3, 1, 0)  # degrees each sheet is turned, from the lowest to the top one
CLIP_Y = LENGTH / 2 - 0.11  # the lip of the clip; the sheets turn around it
CLIP_WIDTH = 0.54
BOX_X, BOX_SIZE, LINE = -0.36, 0.2, 0.012
BOXES = (0.36, 0.05, -0.26)
TICK = 0.0145


def _variant(material, name, color, roughness, shine):
    """Copy of a studio material with another surface."""
    material = material.copy()
    material.name = name
    inputs = material.node_tree.nodes["Principled BSDF"].inputs
    inputs["Base Color"].default_value = color
    inputs["Roughness"].default_value = roughness
    inputs["Specular IOR Level"].default_value = shine
    return material


def _height(x, y, k):
    """How high sheet number k lies: tight under the clip, looser towards the far end, corners up."""
    loose = max(0, (CLIP_Y - y) / LENGTH) ** 2
    return k * (SHEET + 0.002 + 0.012 * loose) + 0.05 * loose * (x / WIDTH * 2) ** 2 * (0.4 + 0.12 * k)


def _mesh(verts, faces, mat):
    mesh = bpy.data.meshes.new("Mesh")
    mesh.from_pydata(verts, [], faces)
    mesh.shade_smooth()
    mesh.materials.append(mat)
    obj = bpy.data.objects.new("Mesh", mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def _sheet(k, mat, columns=48, rows=68):
    verts, faces = [], []
    for j in range(rows + 1):
        for i in range(columns + 1):
            x, y = WIDTH * (i / columns - 0.5), LENGTH * (j / rows - 0.5)
            verts.append((x, y, _height(x, y, k)))
    for j in range(rows):
        for i in range(columns):
            a = j * (columns + 1) + i
            faces.append((a, a + 1, a + columns + 2, a + columns + 1))
    sheet = _mesh(verts, faces, mat)
    thick = sheet.modifiers.new("Thickness", "SOLIDIFY")
    thick.thickness, thick.offset = SHEET, -1
    sheet.modifiers.new("Crisp edges", "EDGE_SPLIT")
    # Turned around the clip, not around the middle of the sheet
    angle = math.radians(FAN[k])
    sheet.rotation_euler.z = angle
    sheet.location = (math.sin(angle) * CLIP_Y, CLIP_Y - math.cos(angle) * CLIP_Y, 0)


def _on_paper(x, y, above):
    return (x, y, _height(x, y, len(FAN) - 1) + above)


def _square(x, y, size, radius, steps=8):
    """Points around a square with round corners, twelve more along every side."""
    points = []
    half = size / 2 - radius
    corners = ((half, half), (-half, half), (-half, -half), (half, -half))
    for quarter, (cx, cy) in enumerate(corners):
        for i in range(steps + 1):
            angle = math.radians(90 * (quarter + i / steps))
            points.append((x + cx + radius * math.cos(angle), y + cy + radius * math.sin(angle)))
        nx, ny = corners[(quarter + 1) % 4]
        (sx, sy), end = points[-1], math.radians(90 * (quarter + 1))
        ex, ey = x + nx + radius * math.cos(end), y + ny + radius * math.sin(end)
        points += [(sx + (ex - sx) * i / 12, sy + (ey - sy) * i / 12) for i in range(1, 12)]
    return points


def _box(x, y, mat):
    """Printed square: a thin black line that follows the curve of the top sheet."""
    outside, inside = _square(x, y, BOX_SIZE, 0.018), _square(x, y, BOX_SIZE - 2 * LINE, 0.008)
    n = len(outside)
    verts = [_on_paper(px, py, 0.0015) for px, py in outside + inside]
    _mesh(verts, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], mat)


def _tick(s, x, y):
    """One quick stroke: down, a tight turn and a long way up."""
    corner = Vector((x - 0.012, y - 0.05))
    down = (Vector((x - 0.064, y + 0.016)) - corner).normalized()
    up = (Vector((x + 0.112, y + 0.135)) - corner).normalized()
    turn = [corner + down * 0.02 * (1 - i / 8) ** 2 + up * 0.02 * (i / 8) ** 2 for i in range(9)]
    stroke = [corner + down * 0.084, *turn, corner + up * 0.223]
    light = s.glow(GLOW)
    points = [_on_paper(px, py, TICK + 0.004) for px, py in stroke]
    s.tube(points, TICK, light, smooth=False)
    for end in (points[0], points[-1]):
        s.sphere(end, TICK, light)


def _clip(s):
    """Binder clip: a folded black spring and two wire handles."""
    stack = _height(0, CLIP_Y, len(FAN) - 1)
    middle, back, tall, r = stack / 2 - SHEET / 2, LENGTH / 2 + 0.1, 0.125, 0.055
    lip = stack / 2 + SHEET / 2 + 0.012
    # Upper half of the side view, from the lip up the jaw and around the corner
    half = []
    for i in range(17):
        t = i / 16
        half.append((CLIP_Y + (back - r - CLIP_Y) * t, lip + (tall - lip) * (0.75 * t + 0.25 * t * t)))
    half += [(back - r + r * math.sin(a), tall - r + r * math.cos(a)) for a in (math.radians(9 * i) for i in range(1, 11))]
    side = [(y, middle + z) for y, z in half] + [(y, middle - z) for y, z in half[::-1]]

    lacquer = _variant(s.black_chrome(), "Lacquer", (0.14, 0.15, 0.145, 1), 0.24, 0.5)
    curve = bpy.data.curves.new("Spring", "CURVE")
    curve.dimensions = "2D"
    curve.extrude, curve.bevel_depth, curve.bevel_resolution = CLIP_WIDTH / 2, 0.007, 4
    spline = curve.splines.new("POLY")
    spline.points.add(len(side) - 1)
    for point, (y, z) in zip(spline.points, side):
        point.co = (y, z, 0, 1)
    curve.materials.append(lacquer)
    spring = bpy.data.objects.new("Spring", curve)
    spring.rotation_euler = (math.pi / 2, 0, math.pi / 2)
    bpy.context.collection.objects.link(spring)

    # Rolled lips, open in the middle, where the wires go in
    edge = CLIP_WIDTH / 2 + 0.007
    for z in (side[0][1], side[-1][1]):
        for sign in (-1, 1):
            s.cylinder((sign * 0.11, CLIP_Y, z), (sign * edge, CLIP_Y, z), 0.021, lacquer, edge=0.006)

    # Handles: the upper one lies on the paper, the lower one points away
    loop = [(0.13, 0), (0.09, 0), (0.078, 0.02), (0.08, 0.1), (0.1, 0.22), (0.122, 0.33), (0.1, 0.42), (0, 0.455)]
    loop += [(-x, y) for x, y in loop[-2::-1]]
    s.tube([(x, CLIP_Y - y, side[0][1] + 0.004 - 0.01 * min(1, y / 0.1)) for x, y in loop], 0.0135, s.chrome())
    s.tube([(x, CLIP_Y + y, side[-1][1]) for x, y in loop], 0.0135, s.chrome())


def _lamp(place, aim, size, watts):
    """Extra softbox, next to the ones that the whole studio shares."""
    light = bpy.data.lights.new("Lamp", "AREA")
    light.size, light.energy = size, watts
    obj = bpy.data.objects.new("Lamp", light)
    obj.location = place
    obj.rotation_euler = (Vector(aim) - Vector(place)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(obj)


def build(s):
    s.camera(AZIMUTH, ELEVATION, fit=FIT, target=TARGET)
    s.lights(azimuth=AZIMUTH, key=KEY, green=RIM)
    # Close to the clip, so the light fades out down the sheet
    _lamp(LAMP, (0, 0.45, 0), LAMP_SIZE, WATTS)

    paper = _variant(s.rubber(), "Paper", (*PAPER, 1), 0.75, 0.3)
    ink = _variant(s.rubber(), "Ink", (0.004, 0.004, 0.004, 1), 1, 0)

    for k in range(len(FAN)):
        _sheet(k, paper)
    _clip(s)
    for y in BOXES:
        _box(BOX_X, y, ink)
    _tick(s, BOX_X, BOXES[0])
