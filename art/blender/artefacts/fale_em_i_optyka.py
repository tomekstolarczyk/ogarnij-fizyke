"""Five parallel rays meet in the focus of a thick lens. Light pulses that start side
by side also get there at the same moment: this is why a lens focuses at all."""

import math

import bpy
from mathutils import Vector

AZIMUTH = 34  # from behind the lens: the rays come towards us and nothing covers them
INDEX = 1.47  # refractive index, the same as in s.glass()
FRONT = -0.62  # x where the axis enters the glass
THICKNESS = 0.66
CURVATURE = 1.02  # radius of the front surface
APERTURE = 0.85
FOCUS = 0.90
START = -1.1  # the rays fade in from here
RAYS = (-0.5, -0.25, 0, 0.25, 0.5)
SPACING = 0.75  # optical distance between two pulses on a ray

# Optical length (metres of glass count INDEX times) from x = 0 to the focus
TOTAL = FRONT + INDEX * THICKNESS + (FOCUS - FRONT - THICKNESS)


def trace(h):
    """Follows the ray at height h: where it enters the glass, where it leaves it
    and how far it goes inside. The front is a sphere, the back surface lies exactly
    where every path takes equally long (Fermat), so there is no spherical aberration."""
    cos_in = math.sqrt(1 - (h / CURVATURE) ** 2)
    x = FRONT + CURVATURE * (1 - cos_in)
    # Snell's law in vector form
    bend = cos_in / INDEX - math.sqrt(1 - (1 - cos_in**2) / INDEX**2)
    dx, dz = 1 / INDEX - bend * cos_in, bend * h / CURVATURE
    # Solve INDEX * inside + distance to focus = rest for the length inside
    rest = TOTAL - x
    b = rest * INDEX + (x - FOCUS) * dx + h * dz
    c = rest**2 - (x - FOCUS) ** 2 - h**2
    inside = (b - math.sqrt(b * b - (INDEX**2 - 1) * c)) / (INDEX**2 - 1)
    return (x, h), (x + inside * dx, h + inside * dz), inside


def beam_material(s):
    """Dim green line with bright pulses running along it. Every beam stores the optical
    length travelled so far ("path"); one clock value then moves all the pulses."""
    mat = bpy.data.materials.new("Beam")
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    nodes.clear()

    def calc(operation, a, b=0.0):
        node = nodes.new("ShaderNodeMath")
        node.operation = operation
        for socket, value in zip(node.inputs, (a, b)):
            if isinstance(value, bpy.types.NodeSocket):
                links.new(value, socket)
            else:
                socket.default_value = value
        return node.outputs[0]

    def ramp(value, start, end, low, high):
        node = nodes.new("ShaderNodeMapRange")
        node.interpolation_type = "SMOOTHERSTEP"
        for name, number in (("From Min", start), ("From Max", end), ("To Min", low), ("To Max", high)):
            node.inputs[name].default_value = number
        links.new(value, node.inputs["Value"])
        return node.outputs[0]

    path = nodes.new("ShaderNodeAttribute")
    path.attribute_name = "path"
    clock = nodes.new("ShaderNodeValue")
    # Place relative to the nearest pulse, in spacings: below zero is behind it, above zero
    # ahead of it. A pulse reaches the focus at t = 0.5.
    phase = calc("SUBTRACT", calc("DIVIDE", calc("SUBTRACT", path.outputs["Fac"], TOTAL), SPACING), clock.outputs[0])
    place = calc("SUBTRACT", calc("FRACT", phase), 0.5)
    # A sharp front and a long tail show which way the light goes, even in a still picture
    pulse = calc("MULTIPLY", ramp(place, -0.5, 0.0, 0, 1), ramp(place, 0.09, 0.0, 0, 1))

    emission = nodes.new("ShaderNodeEmission")
    emission.inputs["Color"].default_value = (*s.GREEN, 1)
    links.new(ramp(pulse, 0.0, 1.0, 0.5, 2.5), emission.inputs["Strength"])
    fade = nodes.new("ShaderNodeMixShader")
    links.new(ramp(path.outputs["Fac"], START, START + 0.45, 0, 1), fade.inputs[0])
    links.new(nodes.new("ShaderNodeBsdfTransparent").outputs[0], fade.inputs[1])
    links.new(emission.outputs[0], fade.inputs[2])
    out = nodes.new("ShaderNodeOutputMaterial")
    links.new(fade.outputs[0], out.inputs[0])
    return mat, clock.outputs[0]


def beam(start, end, path_start, path_end, mat, radius=0.0095, sides=24):
    """Straight tube in the plane y = 0 that knows the optical path at both ends."""
    a, b = Vector((start[0], 0, start[1])), Vector((end[0], 0, end[1]))
    turn = (b - a).to_track_quat("Z", "Y")
    angles = [2 * math.pi * i / sides for i in range(sides)]
    ring = [turn @ Vector((radius * math.cos(v), radius * math.sin(v), 0)) for v in angles]
    faces = [(i, (i + 1) % sides, sides + (i + 1) % sides, sides + i) for i in range(sides)]
    mesh = bpy.data.meshes.new("Beam")
    mesh.from_pydata([a + p for p in ring] + [b + p for p in ring], [], faces)
    mesh.attributes.new("path", "FLOAT", "POINT").data.foreach_set("value", [path_start] * sides + [path_end] * sides)
    mesh.materials.append(mat)
    mesh.shade_smooth()
    obj = bpy.data.objects.new("Beam", mesh)
    # A lens this strong shows every ray three times over; without the mirror images it reads clean
    obj.visible_glossy = False
    bpy.context.collection.objects.link(obj)
    return obj


def build(s):
    s.camera(azimuth=AZIMUTH, elevation=16, fit=0.95)
    s.lights(azimuth=AZIMUTH, green=0, key=1.25)

    steps = 64
    rays = [trace(APERTURE * i / steps) for i in range(steps + 1)]
    front = [(h, x) for (x, h), _, _ in rays]
    back = [(h, x) for _, (x, h), _ in reversed(rays)]
    lens = s.lathe(front + back, s.glass(), steps=256)
    lens.rotation_euler = (0, math.radians(90), 0)
    rim_x = (front[-1][1] + back[0][1]) / 2
    upright = (0, math.radians(90), 0)
    # Rubber seal between glass and metal; it also keeps the chrome from mirroring in the lens
    s.torus((rim_x, 0, 0), APERTURE - 0.005, 0.022, s.rubber(), rotation=upright)
    s.torus((rim_x, 0, 0), APERTURE + 0.03, 0.03, s.chrome(), rotation=upright)

    mat, clock = beam_material(s)
    for h in RAYS:
        enters, leaves, inside = trace(h)
        at_glass, at_air = enters[0], enters[0] + INDEX * inside
        incoming = beam((START, h), enters, START, at_glass, mat)
        incoming.visible_transmission = False
        # Starts a bit deeper, or the flat end of the tube would stick out of the curved glass
        deeper = [a + 0.05 * (b - a) for a, b in zip(enters, leaves)]
        beam(deeper, leaves, at_glass + 0.05 * (at_air - at_glass), at_air, mat)
        beam(leaves, (FOCUS, 0), at_air, TOTAL, mat)
    focus = s.sphere((FOCUS, 0, 0), 0.03, s.glow(9))
    focus.visible_glossy = False

    state = {"clock": clock, "focus": focus}
    animate(state, 0)
    return state


def animate(state, t):
    state["clock"].default_value = t
    # The focus swells softly as all five pulses arrive
    flash = math.exp(-(((t - 0.5) / 0.09) ** 2))
    state["focus"].scale = [1 + 0.6 * flash] * 3
