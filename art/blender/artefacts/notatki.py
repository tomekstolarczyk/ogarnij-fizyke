"""Cover of the handwritten notes: a closed notebook with a chrome pen on top.
The green light is the elastic band that keeps the notebook shut."""

import math

import bpy
from mathutils import Vector

AZIMUTH, ELEVATION = 32, 35
FIT = 0.86
TARGET = (0.04, -0.15, -0.11)
KEY, RIM = 1.6, 0.15
LAMP, WATTS = (-1.67, 2.67, 2.46), 9
WIDTH, LENGTH, THICKNESS = 1.12, 1.6, 0.26  # of the closed notebook
BOARD = 0.03  # thickness of the cover
BAND_X, BAND_WIDTH, BAND_THICKNESS = 0.36, 0.038, 0.014
PAPER = (0.42, 0.39, 0.32)
LINES = 260
PEN_RADIUS = 0.055
PEN_ANGLE, PEN_AT = -23, (-0.02, 0.02)
RIBBON_X, RIBBON_LENGTH, RIBBON_WIDTH = -0.16, 0.34, 0.044


def _plate(outlines, thickness, edge, mat):
    """Flat piece with soft edges. The first outline is its shape, the rest are holes."""
    curve = bpy.data.curves.new("Plate", "CURVE")
    curve.dimensions, curve.fill_mode = "2D", "BOTH"
    curve.extrude, curve.bevel_depth, curve.bevel_resolution = thickness / 2 - edge, edge, 5
    for outline in outlines:
        spline = curve.splines.new("POLY")
        spline.points.add(len(outline) - 1)
        for point, (x, y) in zip(spline.points, outline):
            point.co = (x, y, 0, 1)
        spline.use_cyclic_u = True
    obj = bpy.data.objects.new("Plate", curve)
    bpy.context.collection.objects.link(obj)
    curve.materials.append(mat)
    return obj


def _rounded(left, right, bottom, top, radius, steps=12):
    """Rectangle with round corners, as a list of points."""
    points = []
    corners = ((right - radius, top - radius), (left + radius, top - radius), (left + radius, bottom + radius), (right - radius, bottom + radius))
    for quarter, (x, y) in enumerate(corners):
        for i in range(steps + 1):
            angle = math.radians(90 * (quarter + i / steps))
            points.append((x + radius * math.cos(angle), y + radius * math.sin(angle)))
    return points


def _arc(x, bulge, height, steps=24):
    """Bulging line from the bottom of the book to its top, for the spine and the pages."""
    return [(x + bulge * math.cos(math.pi * (i / steps - 0.5)), height * (0.5 + 0.5 * math.sin(math.pi * (i / steps - 0.5)))) for i in range(steps + 1)]


def _paper():
    """Block of pages: cream, with the fine lines of a few hundred sheets."""
    mat = bpy.data.materials.new("Pages")
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    where = nodes.new("ShaderNodeTexCoord")
    stretch = nodes.new("ShaderNodeMapping")
    stretch.inputs["Scale"].default_value = (0.5, LINES, 0.5)
    noise = nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 1
    tone = nodes.new("ShaderNodeValToRGB")
    tone.color_ramp.elements[0].position, tone.color_ramp.elements[1].position = 0.35, 0.6
    tone.color_ramp.elements[0].color = (*[c * 0.45 for c in PAPER], 1)
    tone.color_ramp.elements[1].color = (*PAPER, 1)
    links.new(where.outputs["Object"], stretch.inputs[0])
    links.new(stretch.outputs[0], noise.inputs["Vector"])
    links.new(noise.outputs[0], tone.inputs[0])
    bsdf = nodes["Principled BSDF"]
    links.new(tone.outputs[0], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.7
    return mat


def _pen(s):
    """Fountain pen with its cap on, along Z, the cap at the bottom, the clip towards -X."""
    half = 0.62
    profile = []
    for i in range(81):
        z = half * (i / 40 - 1)
        ends = (1 - abs(z / half) ** 6) ** 0.5
        profile.append((PEN_RADIUS * ends * (1 - 0.2 * max(0, z / half) ** 2), z))
    pen = [s.lathe(profile, s.chrome())]
    # The end of the cap: a chrome ring between two black grooves
    for z in (-0.02, 0.036):
        pen.append(s.cylinder((0, 0, z - 0.009), (0, 0, z + 0.009), PEN_RADIUS + 0.001, s.gloss_black(), edge=0.002))
    pen.append(s.torus((0, 0, 0.008), PEN_RADIUS - 0.004, 0.013, s.chrome()))
    wire = [(0.03, -0.56), (0.078, -0.555), (0.094, -0.5), (0.092, -0.35), (0.084, -0.22), (0.072, -0.14)]
    pen.append(s.tube([(-x, 0, z) for x, z in wire], 0.0125, s.chrome()))
    pen.append(s.sphere((-0.0735, 0, -0.135), 0.018, s.chrome()))
    return s.group(*pen)


def _ribbon(x, near):
    """Bookmark: out of the pages, over the edge of the cover and down to the table."""
    verts, steps, half = [], 80, RIBBON_WIDTH / 2
    for i in range(steps + 1):
        for side in (-1, 0, 1):
            # Swallowtail: the middle of the end is cut out
            length = RIBBON_LENGTH - (0 if side else 0.04)
            out = -0.1 + (length + 0.1) * i / steps  # how far it has come out of the notebook
            fall = min(1, max(0, (out + 0.02) / 0.2))
            z = 0.14 - 0.128 * fall * fall * (3 - 2 * fall) + 0.5 * max(0, out - 0.2) ** 2
            verts.append((x - 0.9 * max(0, out) ** 2 + side * half, near - out, z))
    faces = [(a, a + 1, a + 4, a + 3) for i in range(steps) for a in (3 * i, 3 * i + 1)]
    mesh = bpy.data.meshes.new("Ribbon")
    mesh.from_pydata(verts, [], faces)
    mesh.shade_smooth()
    satin = bpy.data.materials.new("Satin")
    satin.use_nodes = True
    inputs = satin.node_tree.nodes["Principled BSDF"].inputs
    inputs["Base Color"].default_value = (0.07, 0.074, 0.071, 1)
    inputs["Roughness"].default_value = 0.35
    inputs["Specular IOR Level"].default_value = 1
    mesh.materials.append(satin)
    obj = bpy.data.objects.new("Ribbon", mesh)
    obj.modifiers.new("Thickness", "SOLIDIFY").thickness = 0.003
    obj.modifiers.new("Crisp edges", "EDGE_SPLIT")
    bpy.context.collection.objects.link(obj)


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
    # A black cover mirrors only the dark back of the studio, so there is a light there
    _lamp(LAMP, (0, 0, 0), 3, WATTS)

    left, right, near, far = -WIDTH / 2, WIDTH / 2, -LENGTH / 2, LENGTH / 2

    # Cover: two boards and a round spine, all from the same black material
    for z in (BOARD / 2, THICKNESS - BOARD / 2):
        board = _plate([_rounded(left + 0.012, right - 0.012, near + 0.012, far - 0.012, 0.05)], BOARD, 0.012, s.rubber())
        board.location.z = z
    outside = _arc(left + 0.03, -0.05, THICKNESS - 0.012)
    inside = [(x + BOARD, 0.012 + z * 0.88) for x, z in outside]
    spine = _plate([outside + inside[::-1]], LENGTH, 0.006, s.rubber())
    spine.rotation_euler.x = math.pi / 2
    spine.location.z = 0.006

    # Pages, with the hollow fore edge that every sewn book has
    low, height = BOARD, THICKNESS - 2 * BOARD
    fore_edge = [(x, low + z) for x, z in _arc(right - 0.035, -0.02, height)]
    pages = _plate([[(left + 0.05, low), *fore_edge, (left + 0.05, low + height)]], LENGTH - 0.07, 0.002, _paper())
    pages.rotation_euler.x = math.pi / 2

    # Elastic band all the way around, a flat loop standing across the notebook
    t = BAND_THICKNESS
    outer = _rounded(near - t, far + t, -t, THICKNESS + t, 0.02)
    inner = _rounded(near, far, 0, THICKNESS, 0.01)
    band = _plate([outer, inner], BAND_WIDTH, 0.004, s.glow(6))
    band.rotation_euler = (math.pi / 2, 0, math.pi / 2)
    band.location.x = BAND_X

    _ribbon(RIBBON_X, near)

    # The pen lies across the band, so that end is a little higher
    angle = math.radians(PEN_ANGLE)
    rest = -0.5  # where it touches the cover, measured from its middle
    lift = BAND_THICKNESS / ((BAND_X - PEN_AT[0]) / math.cos(angle) - rest)
    pen = _pen(s)
    pen.rotation_euler = (0, math.pi / 2 - lift, angle)
    pen.location = (*PEN_AT, THICKNESS + PEN_RADIUS - rest * lift)
