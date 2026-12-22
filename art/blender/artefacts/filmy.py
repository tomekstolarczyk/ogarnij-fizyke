"""Cover of the films: a camera with one big lens. The green light is its
recording lamp, which also shows up as a faint glint in the glass."""

import math

import bpy
from mathutils import Vector

AZIMUTH, ELEVATION = 24, 13
FIT = 0.79
TARGET = (0.13, -0.2, -0.19)
KEY, RIM = 2.1, 0.12
LAMP, WATTS, LAMP_SIZE = (-2.0, 2.8, 2.0), 6, 1.5
WINDOW_TILT = 7.8
WIDTH, DEPTH = 1.62, 0.44  # the body seen from above
LENS_X, LENS_Z = -0.02, -0.03
GLINT = (0.38, -2.2, -0.62)
GLINT_SIZE, GLINT_LIGHT = 0.15, 1.3
COAT = 2.1
IRIS, LEAN = 0.115, 11
IRIS_ROUGH = 0.3


def _variant(material, name, **inputs):
    """Copy of a studio material with a few settings changed."""
    material = material.copy()
    material.name = name
    for key, value in inputs.items():
        material.node_tree.nodes["Principled BSDF"].inputs[key].default_value = value
    return material


def _soft(glow):
    """The same light, fading out towards the edge of the lamp."""
    glow = glow.copy()
    nodes, links = glow.node_tree.nodes, glow.node_tree.links
    facing = nodes.new("ShaderNodeLayerWeight")
    fade = nodes.new("ShaderNodeValToRGB")
    fade.color_ramp.elements[0].color = nodes["Emission"].inputs[0].default_value
    fade.color_ramp.elements[1].color = (0, 0, 0, 1)
    fade.color_ramp.elements[1].position = 0.6
    fade.color_ramp.interpolation = "EASE"
    links.new(facing.outputs["Facing"], fade.inputs[0])
    links.new(fade.outputs[0], nodes["Emission"].inputs[0])
    return glow


def _layer(bottom, top, mat, inset=0.0, edge=0.02):
    """One storey of the body: a long plate with round ends and soft edges."""
    radius = DEPTH / 2 - inset - edge
    reach = WIDTH / 2 - DEPTH / 2
    curve = bpy.data.curves.new("Layer", "CURVE")
    curve.dimensions, curve.fill_mode = "2D", "BOTH"
    curve.extrude, curve.bevel_depth, curve.bevel_resolution = (top - bottom) / 2 - edge, edge, 6
    spline = curve.splines.new("POLY")
    points = []
    for middle, start in ((reach, -90), (-reach, 90)):
        for i in range(65):
            angle = math.radians(start + 180 * i / 64)
            points.append((middle + radius * math.cos(angle), radius * math.sin(angle)))
    spline.points.add(len(points) - 1)
    for point, (x, y) in zip(spline.points, points):
        point.co = (x, y, 0, 1)
    spline.use_cyclic_u = True
    obj = bpy.data.objects.new("Layer", curve)
    obj.location.z = (bottom + top) / 2
    bpy.context.collection.objects.link(obj)
    curve.materials.append(mat)
    return obj


def _ring(s, inner, outer, back, front, mat, edge=0.012, steps=192):
    """Ring of the lens with rounded edges, `back` and `front` measured from the body."""
    corners = [(outer - edge, front - edge, 0), (inner + edge, front - edge, 90), (inner + edge, back + edge, 180), (outer - edge, back + edge, 270)]
    profile = []
    for r, z, start in corners:
        for i in range(7):
            angle = math.radians(start + 15 * i)
            profile.append((r + edge * math.cos(angle), z + edge * math.sin(angle)))
    return s.lathe(profile + profile[:1], mat, steps=steps)


def _grip(obj, ribs, depth):
    """Cuts grooves into the rim of a round part, so fingers don't slip."""
    rim = 0.9 * max(vertex.co.x for vertex in obj.data.vertices)
    for vertex in obj.data.vertices:
        if vertex.co.xy.length < rim:
            continue
        groove = max(0, math.cos(ribs * math.atan2(vertex.co.y, vertex.co.x))) ** 2
        vertex.co.x *= 1 - depth * groove
        vertex.co.y *= 1 - depth * groove
    return obj


def _knob(radius, height, dome, edge=0.014):
    """Profile of a button: straight side, rounded edge, domed top."""
    corner = [(radius - edge + edge * math.cos(a), height - edge + edge * math.sin(a)) for a in (math.radians(11.25 * i) for i in range(9))]
    top = [((radius - edge) * (1 - i / 20), height + dome * (1 - (1 - i / 20) ** 2)) for i in range(1, 21)]
    return [(0, 0), (radius, 0)] + corner + top


def _element(s, radius, edge_at, bulge, mat):
    """Glass element: a dome at the front, a flatter one at the back."""
    front = [(radius * i / 40, edge_at + bulge * (1 - (i / 40) ** 2)) for i in range(41)]
    back = [(radius * i / 40, edge_at - 0.02 + 0.3 * bulge * (1 - (i / 40) ** 2)) for i in range(40, -1, -1)]
    return s.lathe(front + back, mat, steps=192)


def _iris(radius, hole, depth, mat, blades=9):
    """Aperture. Every blade leans a little, so each one lies over the next."""
    half = math.acos(hole / radius)
    outline = [(radius * math.cos(half * i / 24), radius * math.sin(half * i / 24), 0) for i in range(-24, 25)]
    parts = []
    for k in range(blades):
        mesh = bpy.data.meshes.new("Blade")
        mesh.from_pydata(outline, [], [range(len(outline))])
        blade = bpy.data.objects.new("Blade", mesh)
        bpy.context.collection.objects.link(blade)
        mesh.materials.append(mat)
        blade.rotation_mode = "ZYX"
        blade.rotation_euler = (math.radians(LEAN), 0, 2 * math.pi * k / blades)
        blade.location.z = depth
        parts.append(blade)
    return parts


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
    _lamp(LAMP, (0, 0, 0), LAMP_SIZE, WATTS)

    matte = _variant(s.black_chrome(), "Matte", Roughness=0.36)
    blades = _variant(s.steel(), "Blades", Roughness=IRIS_ROUGH)
    coated = s.glass((0.96, 1, 0.98), "CoatedGlass", ior=1.5)
    coated = _variant(coated, "Coated", **{"Coat Weight": 1, "Coat IOR": COAT})

    # Body: base, leather and top plate, with a thin chrome line under the plate
    _layer(-0.47, -0.37, matte)
    _layer(-0.38, 0.23, s.rubber(), inset=0.006)
    _layer(0.225, 0.245, s.chrome(), inset=-0.004, edge=0.008)
    _layer(0.242, 0.47, matte, edge=0.035)

    # Lens, built standing up and then turned towards the viewer
    lens = [
        _ring(s, 0.2, 0.45, -0.01, 0.07, s.chrome(), edge=0.022),
        _ring(s, 0.2, 0.405, 0.03, 0.22, matte),
        _ring(s, 0.2, 0.43, 0.125, 0.165, s.chrome(), edge=0.019),
        _grip(_ring(s, 0.3, 0.445, 0.2, 0.38, s.rubber(), edge=0.02, steps=720), 60, 0.035),
        _ring(s, 0.3, 0.424, 0.385, 0.415, s.chrome(), edge=0.014),
        _ring(s, 0.37, 0.44, 0.41, 0.56, matte, edge=0.034),
        _ring(s, 0.362, 0.384, 0.5, 0.548, s.chrome(), edge=0.0105),
        # Inside, getting narrower
        _ring(s, 0.3, 0.37, 0.4, 0.5, s.gloss_black(), edge=0.028),
        _ring(s, 0.285, 0.303, 0.38, 0.46, s.chrome(), edge=0.0085),
        _ring(s, 0.235, 0.3, 0.29, 0.39, s.gloss_black(), edge=0.03),
        _ring(s, 0.222, 0.238, 0.28, 0.35, s.chrome(), edge=0.0075),
        _element(s, 0.364, 0.485, 0.07, coated),
        _element(s, 0.23, 0.33, -0.04, coated),
        *_iris(0.26, IRIS, 0.2, blades),
        _element(s, 0.16, 0.12, 0.06, coated),
        _ring(s, 0.0, 0.3, -0.05, 0.0, s.gloss_black()),
    ]
    lens = s.group(*lens)
    lens.location = (LENS_X, -DEPTH / 2, LENS_Z)
    lens.rotation_euler.x = math.pi / 2

    # Shutter dial and button, with slightly domed tops: a flat one mirrors only the dark ceiling
    _grip(s.lathe(_knob(0.13, 0.075, 0.0), s.chrome(), steps=560, center=(-0.36, 0, 0.47)), 40, 0.05)
    s.lathe(_knob(0.095, 0.03, 0.012), s.chrome(), center=(-0.36, 0, 0.54))
    s.cylinder((-0.6, -0.01, 0.46), (-0.6, -0.01, 0.495), 0.08, matte)
    s.lathe(_knob(0.052, 0.045, 0.014), s.chrome(), center=(-0.6, -0.01, 0.49))

    # Viewfinder window
    front = -DEPTH / 2
    s.box((0.52, front, 0.355), (0.24, 0.02, 0.13), s.chrome(), edge=0.009)
    s.box((0.52, front - 0.007, 0.355), (0.215, 0.02, 0.105), s.gloss_black(), edge=0.009, rotation=(math.radians(-WINDOW_TILT), 0, 0))

    # Recording lamp
    s.cylinder((-0.52, front + 0.02, 0.355), (-0.52, front - 0.012, 0.355), 0.056, s.chrome(), edge=0.008)
    s.cylinder((-0.52, front, 0.355), (-0.52, front - 0.022, 0.355), 0.04, s.glow(9), edge=0.012)

    # Its glint in the glass: a second lamp that only mirrors can see, soft at the edge
    glint = s.sphere(GLINT, GLINT_SIZE, _soft(s.glow(GLINT_LIGHT)))
    glint.visible_camera = False
