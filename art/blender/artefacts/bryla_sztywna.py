"""Gyroscope. The outer ring turns, the inner ones give way, and the axle of the
spinning rotor keeps pointing in the same direction: conservation of angular momentum."""

import math

import bpy
from mathutils import Matrix, Vector

OUTER, MIDDLE, INNER = 0.92, 0.785, 0.65  # radii of the gimbal rings
THICKNESS, WIDTH = 0.026, 0.042  # half the size of a ring's cross-section
HOLES = 6
TURNS = 2  # of the rotor in one loop; any whole number of 1/HOLES closes it
UP = Vector((0, 0, 1))


def _oval(radius, thickness, width, power=0.65, steps=48):
    """Closed cross-section for the lathe: a rectangle with round corners and slightly
    convex sides. Flat sides would each reflect just one spot of the studio."""
    points = []
    for i in range(steps + 1):
        angle = 2 * math.pi * i / steps
        c, d = math.cos(angle), math.sin(angle)
        points.append((radius + thickness * math.copysign(abs(c) ** power, c), width * math.copysign(abs(d) ** power, d)))
    return points


def _ring(s, radius, mat, next_radius=None):
    """Gimbal ring in its own XY plane. The pivots on its X axis carry it in the next, larger ring."""
    parts = [s.lathe(_oval(radius, THICKNESS, WIDTH), mat, steps=256)]
    if next_radius:
        for x in (Vector((1, 0, 0)), Vector((-1, 0, 0))):
            parts.append(s.cylinder(x * radius, x * (next_radius + THICKNESS + 0.012), 0.017, s.chrome(), 0.004))
            parts.append(s.cylinder(x * radius, x * (radius + THICKNESS + 0.018), 0.034, s.black_chrome(), 0.006))
    return s.group(*parts)


def _turned_metal(s):
    """Metal finished on a lathe: tiny circular grooves stretch every light into a radial streak."""
    mat = s.steel().copy()
    nodes = mat.node_tree.nodes
    bsdf = nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (0.55, 0.56, 0.55, 1)
    bsdf.inputs["Anisotropic"].default_value = 0.9
    grooves = nodes.new("ShaderNodeTangent")
    grooves.direction_type, grooves.axis = "RADIAL", "Z"
    mat.node_tree.links.new(grooves.outputs[0], bsdf.inputs["Tangent"])
    return mat


def _plate(s):
    """Round plate with holes. In a flat curve circles inside a circle become holes,
    and all the edges come out rounded."""
    curve = bpy.data.curves.new("Plate", "CURVE")
    curve.dimensions, curve.fill_mode = "2D", "BOTH"
    curve.extrude, curve.bevel_depth, curve.bevel_resolution = 0.02, 0.012, 4
    circles = [(0, 0, 0.42)]
    for i in range(HOLES):
        angle = 2 * math.pi * i / HOLES
        circles.append((0.245 * math.cos(angle), 0.245 * math.sin(angle), 0.075))
    for x, y, radius in circles:
        spline = curve.splines.new("POLY")
        spline.points.add(127)
        for i, point in enumerate(spline.points):
            angle = 2 * math.pi * i / 128
            point.co = (x + radius * math.cos(angle), y + radius * math.sin(angle), 0, 1)
        spline.use_cyclic_u = True
    curve.materials.append(_turned_metal(s))
    plate = bpy.data.objects.new("Plate", curve)
    bpy.context.collection.objects.link(plate)
    return plate


def _rotor(s):
    """Heavy wheel on an axle along Z. Most of its mass is in the rim, far from the axle:
    that is what makes a moment of inertia large."""
    rim = s.lathe(_oval(0.465, 0.075, 0.1, 0.6, 64), s.chrome(), steps=256)
    light = s.lathe([(0.5, -0.013), (0.545, -0.013), (0.545, 0.013), (0.5, 0.013)], s.glow(6), steps=256)
    hub = s.lathe([(0, 0.12), (0.045, 0.12), (0.085, 0.03), (0.085, -0.03), (0.045, -0.12), (0, -0.12)], s.chrome())
    axle = s.cylinder((0, 0, -INNER), (0, 0, INNER), 0.024, s.chrome(), 0)
    parts = [rim, light, s.bevel(hub, 0.012), axle, _plate(s)]
    for side in (-1, 1):  # bearings in the inner ring
        parts.append(s.cylinder((0, 0, side * (INNER - 0.075)), (0, 0, side * INNER), 0.045, s.black_chrome(), 0.008))
        parts.append(s.cylinder((0, 0, side * INNER), (0, 0, side * (INNER + THICKNESS + 0.022)), 0.036, s.chrome(), 0.007))
    return s.group(*parts)


def _facing(x, y):
    """Orientation that turns the X and Y axes of an object to the given perpendicular directions."""
    return Matrix((x, y, x.cross(y))).transposed().to_4x4()


def build(s):
    s.camera(azimuth=-26, elevation=16, fit=0.92)
    s.lights(azimuth=-26, key=1.9, green=0.1)

    state = {
        "outer": _ring(s, OUTER, s.chrome()),
        "middle": _ring(s, MIDDLE, s.black_chrome(), OUTER),
        "inner": _ring(s, INNER, s.chrome(), MIDDLE),
        "rotor": _rotor(s),
    }
    animate(state, 0)
    return state


def animate(state, t):
    # The rotor's axle leans towards the camera and to the right, and stays that way
    axle = Vector((0.156, -0.6, 1)).normalized()
    side = UP.cross(axle).normalized()
    spin = Matrix.Rotation(2 * math.pi * TURNS * t, 4, "Z")
    state["rotor"].matrix_world = _facing(side, axle.cross(side)) @ spin

    # Half a turn of the outer ring closes the loop, it looks the same from both sides.
    # Every ring holds the next one by two pivots, so their directions follow one from another
    angle = math.radians(14) + math.pi * t
    outer_pivots = Vector((math.cos(angle), math.sin(angle), 0))
    middle_pivots = outer_pivots.cross(axle).normalized()
    state["outer"].matrix_world = _facing(outer_pivots, UP)
    state["middle"].matrix_world = _facing(outer_pivots, middle_pivots)
    state["inner"].matrix_world = _facing(middle_pivots, axle)
