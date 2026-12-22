"""Faraday's law: a magnet moves in and out of a coil, the changing flux lights a lamp."""

import math

import bpy
from mathutils import Vector

AXIS = 0.22  # height of the common axis of the coil and the magnet
TURNS, RADIUS, WIRE = 7.5, 0.41, 0.042
COIL_START, COIL_END = 0.06, 0.93
MAGNET_HALF, MAGNET_RADIUS = 0.47, 0.215
MIDDLE, SWING = -0.28, 0.28  # where the magnet's centre moves


def _magnet_position(t):
    # A cosine a quarter of a period later: the loop starts at full speed, when the lamp shines
    return MIDDLE + SWING * math.sin(2 * math.pi * t)


def _emf(t):
    """Minus the rate of change of the flux: both poles of the magnet, all turns of the coil."""
    x, speed = _magnet_position(t), math.cos(2 * math.pi * t)
    total = 0
    for i in range(8):
        turn = COIL_START + (COIL_END - COIL_START) * i / 7
        for pole, sign in ((x + MAGNET_HALF, 1), (x - MAGNET_HALF, -1)):
            total -= sign * speed / (RADIUS**2 + (pole - turn) ** 2) ** 1.5
    return total


def _wire(lamp_ends):
    """One piece of wire from one end of the lamp, through the coil, to the other end."""
    coil = []
    for i in range(481):
        a = 2 * math.pi * TURNS * i / 480
        x = COIL_START + (COIL_END - COIL_START) * i / 480
        coil.append(Vector((x, RADIUS * math.cos(a), AXIS + RADIUS * math.sin(a))))

    # The coil ends where the wire runs vertically, so the leads go straight down
    # and turn towards the lamp in a round corner
    bend = 0.13

    def lead(top, lamp_end):
        foot = Vector((top.x, top.y, lamp_end.z))
        inwards = (lamp_end - foot).normalized()
        corner = [
            foot + inwards * bend * (1 - math.cos(a)) + Vector((0, 0, bend * (1 - math.sin(a))))
            for a in (math.radians(90 * i / 12) for i in range(13))
        ]
        path = [top] + corner + [lamp_end]
        # Evenly spaced points, otherwise the curve would cut the corners
        dense = []
        for a, b in zip(path, path[1:]):
            n = max(1, round((b - a).length / 0.02))
            dense += [a.lerp(b, j / n) for j in range(n)]
        return dense + [lamp_end]

    return lead(coil[0], lamp_ends[0])[::-1] + coil[1:-1] + lead(coil[-1], lamp_ends[1])


def _dimmable_light(s):
    """Like s.glow, but with a dimmer. Returns the material and a function: brightness from 0 to 1."""
    mat = bpy.data.materials.new("Induced")
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    nodes.clear()
    out = nodes.new("ShaderNodeOutputMaterial")
    emission = nodes.new("ShaderNodeEmission")
    emission.inputs["Color"].default_value = (*s.GREEN, 1)
    # Seen directly or through glass the lamp has our exact green, on other things it shines brighter
    path = nodes.new("ShaderNodeLightPath")
    strength = nodes.new("ShaderNodeMapRange")
    links.new(path.outputs["Glossy Depth"], strength.inputs["Value"])
    links.new(strength.outputs[0], emission.inputs["Strength"])
    links.new(emission.outputs[0], out.inputs[0])

    def dim(brightness):
        strength.inputs["To Min"].default_value = 0.03 + 0.97 * brightness
        strength.inputs["To Max"].default_value = 9 * brightness

    return mat, dim


def build(s):
    s.camera(azimuth=-34, elevation=17, fit=0.96)
    s.lights(azimuth=-34)

    # The lamp lies under the coil, in the plane of both leads
    half = 0.34
    center = Vector(((COIL_START + COIL_END) / 2, 0, -0.72))
    along = Vector((COIL_END - COIL_START, -2 * RADIUS, 0)).normalized()
    wire = s.tube(_wire((center - along * half, center + along * half)), WIRE, s.chrome())
    wire.data.bevel_resolution = 24  # the turns mirror each other many times, facets would show
    light, dim = _dimmable_light(s)
    s.cylinder(center - along * half, center + along * half, 0.030, light, 0)
    s.cylinder(center - along * half, center + along * half, 0.078, s.glass(), 0.004)
    # An inner surface makes the glass a tube: a solid rod would magnify the light to its full width
    s.cylinder(center - along * half * 0.99, center + along * half * 0.99, 0.060, s.glass(ior=1 / 1.47, name="Bore"), 0.004)
    for side in (-1, 1):
        s.cylinder(center + along * side * (half - 0.05), center + along * side * (half + 0.05), 0.090, s.chrome(), 0.02)

    near = s.cylinder((-MAGNET_HALF, 0, 0), (0, 0, 0), MAGNET_RADIUS, s.rubber(), 0.045)
    far = s.cylinder((0, 0, 0), (MAGNET_HALF, 0, 0), MAGNET_RADIUS, s.chrome(), 0.02)

    strongest = max(abs(_emf(i / 480)) for i in range(480))
    state = {"magnet": s.group(near, far), "dim": dim, "strongest": strongest}
    animate(state, 0)
    return state


def animate(state, t):
    state["magnet"].location = (_magnet_position(t), 0, AXIS)
    # No motion, no light: the power of the lamp goes with the square of the voltage
    state["dim"]((_emf(t) / state["strongest"]) ** 2)
