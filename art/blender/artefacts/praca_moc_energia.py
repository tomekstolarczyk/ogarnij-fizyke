"""Loop-the-loop. The light starts from rest, so its height alone decides its speed:
v = sqrt(2g(H - h)). It climbs back to exactly the same height, where it stops again.

It shines with its kinetic energy: there is none left at either end of the ride, and
that is where the loop can start over without a jump."""

import math
from bisect import bisect_right

from mathutils import Vector

# Heights are those of the ball's centre above the lowest point of its path
START = 1.2  # where the ride begins and ends
WIDE, TIGHT = 0.6, 0.36  # radius of the loop at the bottom and at the top, as in real rollercoasters
TOP = 2 * (WIDE - TIGHT) / math.log(WIDE / TIGHT)  # height of the loop that comes out of these radii
VALLEY, SLOPE = 0.4, math.radians(68)  # radius of the bend below a ramp, steepness of the ramp
ASIDE = 0.12  # the way in and the way out are moved sideways, or they would collide
FLOOR = -0.6  # moves everything down, to the middle of the picture
STEP = 0.004

BALL, RAIL = 0.082, 0.022
GAUGE = 0.06  # half the distance between the rails
TRAIL = 40  # points of the light trail
EXPOSURE = 0.05  # how much of the ride the trail remembers, like a slow shutter


def _half_ride():
    """Path of the ball from the top of the loop to just above the end of the ride.
    The first half of the ride is its mirror image."""
    x, z, heading, way, loop = 0.0, TOP, math.pi, 0.0, 0.0
    points = [(x, way, z)]
    while z < START + 0.03:
        if heading < 2 * math.pi:
            bend = 1 / (WIDE + (TIGHT - WIDE) * z / TOP)
            loop = way
        else:
            bend = 1 / VALLEY if heading < 2 * math.pi + SLOPE else 0
        x += STEP * math.cos(heading + bend * STEP / 2)
        z += STEP * math.sin(heading + bend * STEP / 2)
        heading += bend * STEP
        way += STEP
        points.append((x, way, z))

    def aside(way):
        u = min(1, way / loop)
        return ASIDE * u * u * (3 - 2 * u)

    return [Vector((x, aside(way), z + FLOOR)) for x, way, z in points]


def _mirror(p):
    return Vector((-p.x, -p.y, p.z))


def _timetable(points):
    """When the ball passes each point: 0 at the top of the loop, 1 at the end of the ride."""
    speed = [math.sqrt(max(0, START - (p.z - FLOOR))) for p in points]
    when = [0.0]
    for i in range(1, len(points)):
        if speed[i - 1] == 0:
            break
        when.append(when[-1] + 2 * (points[i] - points[i - 1]).length / (speed[i - 1] + speed[i]))
    return [t / when[-1] for t in when]


def _ball_at(state, u):
    """Position after the part `u` of the whole ride, which is symmetric around its middle."""
    half, when = state["half"], state["when"]
    q = min(1, abs(2 * u - 1))
    i = min(bisect_right(when, q), len(when) - 1)
    p = half[i - 1].lerp(half[i], (q - when[i - 1]) / (when[i] - when[i - 1]))
    return p if u > 0.5 else _mirror(p)


def _track(s, path):
    """Two rails under the ball, joined at both ends into one closed tube, and black ties."""
    height = math.sqrt((BALL + RAIL) ** 2 - GAUGE**2)  # of the ball's centre, when it touches both rails
    left, right, bends = [], [], []
    for i, p in enumerate(path):
        ahead = (path[min(i + 1, len(path) - 1)] - path[max(i - 1, 0)]).normalized()
        across = Vector((0, 1, 0))
        across = (across - across.dot(ahead) * ahead).normalized()
        up = ahead.cross(across)
        middle = p - height * up
        if i % 6 == 0 or i == len(path) - 1:
            left.append(middle + GAUGE * across)
            right.append(middle - GAUGE * across)
        if i in (0, len(path) - 1):
            side = GAUGE if i else -GAUGE
            angles = [math.pi * k / 12 for k in range(1, 12)]
            bends.append([middle + side * (math.cos(a) * across + math.sin(a) * ahead) for a in angles])
        if i % 25 == len(path) % 25 // 2:
            # It ends inside the rails: a tie that covers a rail makes it look broken
            tie, reach = middle - 0.4 * RAIL * up, GAUGE - 0.75 * RAIL
            s.cylinder(tie - reach * across, tie + reach * across, 0.0125, s.black_chrome(), 0, segments=24)
    s.tube(left + bends[1] + right[::-1] + bends[0], RAIL, s.chrome(), closed=True)


def _light(s, trail_of=None):
    """The studio's green light with two changes: it is darker towards its edge, so that
    it looks like a ball, and it can be dimmed with the alpha of the object's colour.
    The trail of a ball also fades: near the ball, along its length and towards its sides."""
    mat = s.glow(5).copy()
    nodes, links = mat.node_tree.nodes, mat.node_tree.links

    def node(kind, *inputs, **settings):
        """A shader node with its inputs either set to a number or linked."""
        new = nodes.new(kind)
        for name, value in settings.items():
            setattr(new, name, value)
        for socket, value in zip(new.inputs, inputs):
            if isinstance(value, (int, float)):
                socket.default_value = value
            else:
                links.new(value, socket)
        return new.outputs

    def math_node(operation, *inputs):
        return node("ShaderNodeMath", *inputs, operation=operation)[0]

    facing = node("ShaderNodeLayerWeight")["Facing"]
    shades = node("ShaderNodeValToRGB", facing)[0]
    stops = shades.node.color_ramp.elements
    stops[0].color = (0.07, 0.9, 0.21, 1)
    stops[1].color = (*(0.3 * c for c in s.GREEN), 1)
    stops.new(0.45).color = (*s.GREEN, 1)
    links.new(shades, nodes["Emission"].inputs[0])

    opacity = node("ShaderNodeObjectInfo")["Alpha"]
    if trail_of:
        along = node("ShaderNodeSeparateXYZ", node("ShaderNodeTexCoord")["UV"])[0]
        from_ball = node("ShaderNodeVectorMath", node("ShaderNodeTexCoord", object=trail_of)["Object"], operation="LENGTH")["Value"]
        clear_of_ball = node("ShaderNodeMapRange", from_ball, BALL, 1.4 * BALL, interpolation_type="SMOOTHSTEP")[0]
        behind = math_node("POWER", math_node("SUBTRACT", 1, along), 1.4)
        sides = math_node("POWER", math_node("SUBTRACT", 1, facing), 0.8)
        for factor in (0.85, clear_of_ball, behind, sides):
            opacity = math_node("MULTIPLY", opacity, factor)
    clear = node("ShaderNodeBsdfTransparent")[0]
    links.new(node("ShaderNodeMixShader", opacity, clear, nodes["Emission"].outputs[0])[0], nodes["Material Output"].inputs[0])
    return mat


def build(s):
    s.camera(azimuth=-24, elevation=14, fit=0.96, target=(-0.063, 0.028, 0))
    s.lights(azimuth=-24, key=1.9, green=0.25)

    half = _half_ride()
    _track(s, [_mirror(p) for p in reversed(half[1:])] + half)

    ball = s.sphere((0, 0, 0), BALL, _light(s))
    trail = s.tube([(0, 0, 0)] * TRAIL, 0.9 * BALL, _light(s, trail_of=ball), smooth=False)
    trail.data.use_fill_caps = False
    state = {"half": half, "when": _timetable(half), "ball": ball, "trail": trail}
    animate(state, 0)
    return state


def animate(state, t):
    # The loop begins where the picture is best: upside down, at the top of the loop
    u = (t + 0.5) % 1
    ball, trail = state["ball"], state["trail"]
    ball.location = _ball_at(state, u)
    for i, point in enumerate(trail.data.splines[0].points):
        point.co = (*_ball_at(state, max(0, u - EXPOSURE * i / (TRAIL - 1))), 1)

    # Full light from the speed it has at the top of the loop upwards, below that it dims
    energy = min(1, (START - (ball.location.z - FLOOR)) / (START - TOP))
    ball.color = trail.color = (1, 1, 1, energy)
