"""A spark gap: two charged spheres on glass insulators and a discharge between them.
Every bolt follows a real line of the electric field, noise on top of it makes it lightning.

Complex numbers are used as points in a plane, it keeps the formulas short.
"""

import cmath
import math

import numpy as np
from mathutils import Vector

RADIUS = 0.35  # of the spheres
HALF_GAP = 0.60  # from the middle to the centre of each sphere
HEIGHT = 0.42  # of the centres
PLINTH = -0.65  # top of the plinth
START = 0.45  # the loop starts at the moment that looks best as a still

HARMONICS = np.array([-3, -2, -1, 1, 2, 3])  # whole numbers, so the noise repeats after t = 1
LEVELS = 6
NODES = 2**LEVELS + 1  # points of one bolt
ALONG = np.linspace(0, 1, NODES)
HOT = (0.5, 1.0, 0.64)  # our green on its way to white


def _image_charges(count=10):
    """Point charges with the same field as two metal spheres, + on the left and - on the right.
    A sphere sees the image of its neighbour, then the image of that image and so on."""
    charge, shift, charges = 1.0, 0.0, []
    for _ in range(count):
        charges += [(charge, shift - HALF_GAP), (-charge, HALF_GAP - shift)]
        distance = 2 * HALF_GAP - shift
        charge, shift = charge * RADIUS / distance, RADIUS**2 / distance
    return np.array(charges).T


def _field_line(angle, step=0.004):
    """Line that leaves the left sphere at this angle and ends on the right one.
    Points are x + i * (distance from the axis)."""
    charge, position = _image_charges()

    def direction(point):
        away = point - position
        field = np.sum(charge * away / abs(away) ** 3)
        return field / abs(field)

    point = RADIUS * cmath.exp(1j * angle) - HALF_GAP
    line = [point]
    while abs(point - HALF_GAP) > RADIUS:
        point += step * direction(point + step / 2 * direction(point))
        line.append(point)
    return np.interp(ALONG, np.linspace(0, 1, len(line)), line)


def _noise(rng, size, loose_end=False):
    """Fractal zigzag: big kicks at a few nodes, half as big at twice as many nodes and so on.
    One row per harmonic, so at time t the shape is exp(2 pi i k t) @ noise."""
    noise = np.zeros((len(HARMONICS), NODES), complex)
    for level in range(1, LEVELS + 1):
        nodes = np.linspace(0, 1, 2**level + 1)
        kicks = rng.uniform(-1, 1, (len(HARMONICS), len(nodes), 2)) @ (1, 1j)
        kicks[:, 0] = 0
        if not loose_end:
            kicks[:, -1] = 0
        # The first level would only make big ugly corners
        weight = 0.5**level * (0.5 if level == 1 else 1)
        noise += [weight * np.interp(ALONG, nodes, row) for row in kicks]
    # Fast harmonics are weaker, otherwise the discharge looks nervous
    return size * noise / abs(HARMONICS)[:, None]


def _halo(s):
    """Our green, but fading out towards the edges of the tube. A bolt is a thin hot core inside
    such a halo: one flat colour looks cut out of paper."""
    mat = s.glow(2.0, name="Halo")
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    emission = next(node for node in nodes if node.type == "EMISSION")
    output = next(node for node in nodes if node.type == "OUTPUT_MATERIAL")

    facing = nodes.new("ShaderNodeLayerWeight")  # 0 in the middle of the tube, 1 at its edge
    opacity = nodes.new("ShaderNodeMapRange")
    opacity.interpolation_type = "SMOOTHSTEP"
    opacity.inputs["To Min"].default_value = 0.42
    opacity.inputs["To Max"].default_value = 0.0
    links.new(facing.outputs["Facing"], opacity.inputs["Value"])

    fade = nodes.new("ShaderNodeMixShader")
    links.new(opacity.outputs[0], fade.inputs[0])
    links.new(nodes.new("ShaderNodeBsdfTransparent").outputs[0], fade.inputs[1])
    links.new(emission.outputs[0], fade.inputs[2])
    links.new(fade.outputs[0], output.inputs["Surface"])
    return mat


def _turned(corners, steps=8):
    """Profile for s.lathe from (radius, z, rounding) corners, like a part from a real lathe."""
    profile = []
    for i, (r, z, rounding) in enumerate(corners):
        if not rounding:
            profile.append((r, z))
            continue
        corner = Vector((r, z))
        before = (Vector(corners[i - 1][:2]) - corner).normalized() * rounding
        after = (Vector(corners[i + 1][:2]) - corner).normalized() * rounding
        # Bezier arc. One point more on each side keeps the flat faces flat in smooth shading
        for t in (-0.03, *np.linspace(0, 1, steps), 1.03):
            profile.append(tuple(corner + before * (1 - t) ** 2 + after * t**2))
    return profile


def _insulator(top, bottom, ribs=5):
    """Ribbed column. On real ones the ribs make the way along the surface longer than
    the way through the air, so the spark jumps between the spheres."""
    pitch = (top - bottom) / ribs
    corners = [(0, top, 0)]
    for i in range(ribs):
        z, rib = top - i * pitch, 0.165 if i % 2 else 0.20
        corners += [(0.09, z, 0), (0.10, z - 0.015, 0), (rib, z - 0.052, 0.014), (rib, z - 0.08, 0.012), (0.10, z - 0.075, 0.01)]
    return corners + [(0.09, bottom, 0), (0, bottom, 0)]


def build(s):
    s.camera(azimuth=-18, elevation=13)
    s.lights(azimuth=-18, key=1.6, green=0.1)

    neck = HEIGHT - RADIUS
    for x in (-HALF_GAP, HALF_GAP):
        s.sphere((x, 0, HEIGHT), RADIUS, s.chrome(), segments=192)
        collar = [(0, neck + 0.03, 0), (0.115, neck + 0.03, 0.012), (0.115, neck - 0.04, 0.012), (0, neck - 0.04, 0)]
        s.lathe(_turned(collar), s.chrome(), center=(x, 0, 0))
        s.lathe(_turned(_insulator(neck - 0.04, PLINTH + 0.03)), s.smoked_glass(), center=(x, 0, 0))
        foot = [(0, 0.06, 0), (0.15, 0.06, 0.012), (0.24, 0.03, 0.02), (0.24, -0.01, 0), (0, -0.01, 0)]
        s.lathe(_turned(foot), s.chrome(), center=(x, 0, PLINTH))

    def rounded_bar(radius):
        half = HALF_GAP + radius * np.exp(1j * np.linspace(-np.pi / 2, np.pi / 2, 64))
        return [(p.real, p.imag, PLINTH - 0.05) for p in (*half, *-half)]

    plinth = s.tube(rounded_bar(0.30), 0.02, s.rubber(), closed=True, smooth=False)
    # A flat curve with thickness is a plate with rounded edges
    plinth.data.dimensions, plinth.data.fill_mode, plinth.data.extrude = "2D", "BOTH", 0.03
    plinth.location.z = PLINTH - 0.05
    s.tube(rounded_bar(0.318), 0.009, s.chrome(), closed=True, smooth=False)

    rng = np.random.default_rng(11)
    hot, soft = s.glow(9, HOT, name="Core"), _halo(s)

    def bolt(line, turn, thickness, noise):
        """`line` lies in a half plane that starts on the axis, `turn` rotates it around the axis."""
        empty = np.zeros((NODES, 3))
        core, halo = s.tube(empty, 1.0, hot, smooth=False).data, s.tube(empty, 1.0, soft).data
        shape = dict(x=line.real, side=line.imag * cmath.exp(1j * turn), noise=noise, thickness=thickness)
        return dict(core=core, halo=halo, flicker=(rng.integers(1, 3), rng.random()), **shape)

    main = bolt(_field_line(0), 0, 0.019 * np.ones(NODES), _noise(rng, 0.10))
    thin = [
        bolt(_field_line(math.radians(angle)), math.radians(turn), 0.011 * np.ones(NODES), _noise(rng, 0.10))
        for angle, turn in ((22, 70), (30, 200), (20, 300), (36, 130), (32, 10))
    ]
    # Forks open towards the negative sphere and die out in the air
    forks = []
    for node, length, turn in ((14, 0.16, 105), (26, 0.18, -65), (38, 0.13, 110)):
        fork = bolt(length * cmath.exp(0.8j) * ALONG, math.radians(turn), 0.011 * (1 - ALONG) ** 0.6, _noise(rng, 0.065, True))
        forks.append((node, fork))

    state = {"main": main, "thin": thin, "forks": forks}
    animate(state, 0)
    return state


def _soften(line, width=7):
    """Running average: a thick halo that followed every corner would cut through itself.
    The odd reflection keeps both ends where they are."""
    longer = np.pad(line, width // 2, mode="reflect", reflect_type="odd")
    return np.convolve(longer, np.full(width, 1 / width), "valid")


def _shape(curve, x, side, thickness):
    points = curve.splines[0].points
    points.foreach_set("co", np.column_stack([x, side.real, HEIGHT + side.imag, np.ones(NODES)]).ravel())
    points.foreach_set("radius", thickness)
    curve.update_tag()


def animate(state, t):
    t += START

    def draw(bolt, x=0.0, side=0j):
        x = x + bolt["x"]
        side = side + bolt["side"] + np.exp(2j * np.pi * HARMONICS * t) @ bolt["noise"]
        beat, phase = bolt["flicker"]
        thickness = bolt["thickness"] * (1 + 0.3 * math.sin(2 * math.pi * (beat * t + phase)))
        _shape(bolt["core"], x, side, 0.28 * thickness)
        _shape(bolt["halo"], _soften(x), _soften(side), thickness)
        return x, side

    x, side = draw(state["main"])
    for bolt in state["thin"]:
        draw(bolt)
    for node, fork in state["forks"]:
        draw(fork, x[node], side[node])
