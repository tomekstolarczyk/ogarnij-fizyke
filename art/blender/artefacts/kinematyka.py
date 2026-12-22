"""A thrown ball photographed with a strobe: a glass bead for every flash, strung on
the trajectory. A single light flies along the wire and lights up the bead it is in."""

import bpy

LAST = 4  # flashes are numbered from the top of the flight: -4 ... 4, so there are 9
SPACING = 0.25  # sideways distance covered between two flashes
DROP = 0.085  # fall during the first flash after the top
TOP = 0.68

FADE = 0.08  # part of the loop in which the light goes on, and later off
START = 0.71  # where the loop begins: two beads past the top


def _position(flash):
    """Projectile motion with time counted in flashes: constant speed sideways,
    constant acceleration down, so the drop grows like 1, 4, 9, 16."""
    return (SPACING * flash, 0, TOP - DROP * flash * flash)


def _mirrored_glass(s):
    """Plain glass reflects only 4% of the softboxes and would be lost on black,
    so the beads get the coating that sunglasses have."""
    mat = s.glass((0.30, 0.35, 0.325), "MirroredGlass", ior=1.5)
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Coat Weight"].default_value = 1
    bsdf.inputs["Coat IOR"].default_value = 2.6
    return mat


def _lamp(s):
    """The studio's green light, but darker towards its edge: a ball, not a flat disc."""
    mat = s.glow(3).copy()
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    facing = nodes.new("ShaderNodeLayerWeight")
    ramp = nodes.new("ShaderNodeValToRGB")
    stops = ramp.color_ramp.elements
    stops[0].color = (0.12, 0.95, 0.27, 1)
    stops[1].color = (*(0.3 * c for c in s.GREEN), 1)
    stops.new(0.45).color = (*s.GREEN, 1)
    links.new(facing.outputs["Facing"], ramp.inputs[0])
    links.new(ramp.outputs[0], nodes["Emission"].inputs[0])
    return mat


def build(s):
    # The near end of the wire looks bigger, the target puts the whole arc in the middle
    s.camera(azimuth=-20, elevation=16, target=(-0.05, 0, -0.042))
    s.lights(azimuth=-20, key=2.0, green=0.15)
    # The kit cuts a hole in the picture behind glass. Here the glass should show the
    # studio bent by refraction, that is what makes a glass ball look like one
    bpy.context.scene.cycles.film_transparent_glass = False

    steps = 160
    s.tube([_position(LAST * (2 * i / steps - 1)) for i in range(steps + 1)], 0.02, s.chrome())
    for flash in range(-LAST, LAST + 1):
        s.sphere(_position(flash), 0.115, _mirrored_glass(s))

    state = {"light": s.sphere((0, 0, 0), 0.052, _lamp(s))}
    animate(state, 0)
    return state


def animate(state, t):
    # On in the first bead, a flight at constant horizontal speed, off in the last
    # bead. The light jumps back to the start while it is off
    u = (t + START) % 1
    flown = min(1, max(0, (u - FADE) / (1 - 2 * FADE)))
    state["light"].location = _position(LAST * (2 * flown - 1))

    on = min(1, u / FADE, (1 - u) / FADE)
    state["light"].scale = [max(1e-3, on * on * (3 - 2 * on))] * 3
