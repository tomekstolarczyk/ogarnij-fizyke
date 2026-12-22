"""Atwood's machine: two weights share one cable over a wheel, so neither can move without the other."""

import math

from mathutils import Vector

RADIUS = 0.37  # of the circle on which the cable lies
AXLE = 0.36  # height of the axle
SWING = 0.19  # how far the weights travel from the middle position
LEFT, RIGHT = 0.70, 0.60  # cable hanging on each side in the middle of the swing

STRANDS = 6
STRAND = 0.0066  # radius of one strand
LAY = 0.17  # length of cable in which a strand goes once around


def _route(way):
    """Where a point of the cable is after travelling `way` from the spot where the
    cable first touches the wheel, and which direction points away from the wheel."""
    turn = min(max(way / RADIUS, 0), math.pi)
    out = Vector((-math.cos(turn), 0, math.sin(turn)))
    point = out * RADIUS + Vector((0, 0, AXLE))
    point.z -= max(0, -way, way - math.pi * RADIUS)  # whatever is not on the wheel hangs
    return point, out


def _strand(number, shift):
    """One strand of the twisted cable, moved along the route by `shift`. The cable
    has a fixed length: what one weight gains, the other one loses."""
    length = LEFT + math.pi * RADIUS + RIGHT
    steps = int(length / LAY * 14)
    points = []
    for i in range(steps + 1):
        along = length * i / steps
        middle, out = _route(along - LEFT + shift)
        angle = 2 * math.pi * (along / LAY + number / STRANDS)
        points.append(middle + 2 * STRAND * (math.cos(angle) * out + math.sin(angle) * Vector((0, 1, 0))))
    return points


def _wheel(s):
    """Grooved rim, hub and spokes, built in the XZ plane around the origin."""
    # Cross-section of the rim: a rounded rectangle. Its sides are slightly convex,
    # flat ones would reflect a single spot of the studio and look like a washer
    middle, half_height, half_width = RADIUS - 0.046, 0.05, 0.052
    section = []
    for i in range(65):
        angle = math.radians(24 + 312 * i / 64)
        c, d = math.cos(angle), math.sin(angle)
        section.append((middle + half_height * math.copysign(abs(c) ** 0.7, c), half_width * math.copysign(abs(d) ** 0.7, d)))
    # The groove covers the cable only up to its middle, so we see it from the front
    groove_radius = 3.3 * STRAND
    groove = [
        (RADIUS - groove_radius * math.cos(math.radians(a)), groove_radius * math.sin(math.radians(a)))
        for a in range(-90, 91, 12)
    ]
    rim = s.lathe(section + groove + section[:1], s.chrome(), steps=256)
    hub = s.bevel(s.lathe([(0, -0.075), (0.078, -0.075), (0.078, 0.075), (0, 0.075)], s.chrome()), 0.022)
    cap = s.bevel(s.lathe([(0, 0.07), (0.045, 0.07), (0.045, 0.1), (0, 0.1)], s.black_chrome()), 0.012)
    for part in (rim, hub, cap):
        part.rotation_euler.x = math.pi / 2  # a lathe turns around Z, the axle lies along Y

    spokes = []
    for i in range(5):
        angle = 2 * math.pi * (i + 0.5) / 5 + math.pi / 2
        direction = Vector((math.cos(angle), 0, math.sin(angle)))
        spoke = s.tube([0.05 * direction, 0.29 * direction], 0.02, s.chrome(), smooth=False)
        spoke.data.splines[0].points[0].radius = 1.35  # thicker at the hub
        spoke.data.splines[0].points[1].radius = 0.75
        spokes.append(spoke)

    wheel = s.group(rim, hub, cap, *spokes)
    wheel.location.z = AXLE
    return wheel


def _weight(s, radius, height, mat, edge):
    """Laboratory weight: a cylinder hanging from the origin by a chrome knob."""
    profile = [(0, 0), (0.034, 0), (0.034, -0.03), (0.072, -0.03), (0.072, -0.085), (0.042, -0.085), (0.042, -0.14), (0, -0.14)]
    knob = s.bevel(s.lathe(profile, s.chrome()), 0.013)
    body = s.cylinder((0, 0, -0.125 - height), (0, 0, -0.125), radius, mat, edge)
    return s.group(knob, body)


def build(s):
    s.camera(azimuth=-29, elevation=14, fit=0.93)
    s.lights(azimuth=-29, key=1.7, green=0.35)

    # Everything hangs from the ceiling by one arm behind the wheel
    s.cylinder((0, 0.06, 0.915), (0, 0.06, 0.975), 0.2, s.black_chrome(), 0.016)
    s.cylinder((0, 0.15, AXLE), (0, 0.15, 0.93), 0.036, s.black_chrome(), 0)
    s.cylinder((0, 0.10, AXLE), (0, 0.20, AXLE), 0.075, s.black_chrome(), 0.016)
    s.cylinder((0, 0, AXLE), (0, 0.12, AXLE), 0.03, s.chrome(), 0)

    light = _weight(s, 0.15, 0.27, s.chrome(), 0.022)
    heavy = _weight(s, 0.215, 0.43, s.rubber(), 0.04)
    s.torus((0, 0, -0.34), 0.216, 0.012, s.glow(6)).parent = heavy

    strands = [s.tube(_strand(i, 0), STRAND, s.chrome()) for i in range(STRANDS)]
    state = {"wheel": _wheel(s), "light": light, "heavy": heavy, "strands": strands}
    animate(state, 0)
    return state


def animate(state, t):
    shift = SWING * math.cos(2 * math.pi * t)
    # The cable does not slip: the wheel turns by exactly the length that passes over it
    state["wheel"].rotation_euler.y = shift / RADIUS
    state["light"].location = _route(shift - LEFT)[0]
    state["heavy"].location = _route(shift + math.pi * RADIUS + RIGHT)[0]
    for number, strand in enumerate(state["strands"]):
        for point, position in zip(strand.data.splines[0].points, _strand(number, shift)):
            point.co = (*position, 1)
