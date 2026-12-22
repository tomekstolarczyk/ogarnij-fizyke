"""Light cone. Time goes up, space sideways, in units where light climbs at exactly 45
degrees. The green line is the life of a traveller: always steeper than the cone,
because nothing outruns light. The ring is a flash sent from the event in the middle."""

import math

import bpy
import numpy as np
from mathutils import Vector

AZIMUTH = -26
HEIGHT = 0.80  # of one cone, and also its radius: that is what 45 degrees means
RING = 0.012


def world_line(time):
    """Place of the traveller; the slope stays below 0.6 of the speed of light."""
    a = math.radians(AZIMUTH)
    x = 0.15 * math.sin(0.9 * math.pi * time / HEIGHT)
    return Vector((x * math.cos(a), x * math.sin(a), time))


def thin_glass(tint, ior, haze):
    """A glass wall without thickness: it reflects like polished glass, but does not bend
    the view, so the line and the ring stay clean when seen through the cones."""
    mat = bpy.data.materials.new("ThinGlass")
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    nodes.clear()
    # The Fresnel node takes the back of a face for the inside of a block of glass.
    # Here both sides are outside, so on the back the index is turned round once more.
    side = nodes.new("ShaderNodeNewGeometry")
    index = nodes.new("ShaderNodeMapRange")
    index.inputs["To Min"].default_value = ior
    index.inputs["To Max"].default_value = 1 / ior
    links.new(side.outputs["Backfacing"], index.inputs["Value"])
    fresnel = nodes.new("ShaderNodeFresnel")
    links.new(index.outputs[0], fresnel.inputs["IOR"])
    clear = nodes.new("ShaderNodeBsdfTransparent")
    clear.inputs["Color"].default_value = (tint, tint, tint, 1)
    gloss = nodes.new("ShaderNodeBsdfGlossy")
    gloss.inputs["Roughness"].default_value = 0.2
    # A breath of frost. Seen edge-on we look through more of it, so the outline gets brighter.
    frost = nodes.new("ShaderNodeBsdfDiffuse")
    edge = nodes.new("ShaderNodeLayerWeight")
    edge.inputs["Blend"].default_value = 0.5
    amount = nodes.new("ShaderNodeMapRange")
    amount.interpolation_type = "SMOOTHSTEP"
    amount.inputs["To Min"].default_value = haze[0]
    amount.inputs["To Max"].default_value = haze[1]
    links.new(edge.outputs["Facing"], amount.inputs["Value"])

    def mix(factor, a, b):
        node = nodes.new("ShaderNodeMixShader")
        links.new(factor, node.inputs[0])
        links.new(a.outputs[0], node.inputs[1])
        links.new(b.outputs[0], node.inputs[2])
        return node

    out = nodes.new("ShaderNodeOutputMaterial")
    wall = mix(fresnel.outputs[0], mix(amount.outputs[0], clear, frost), gloss)
    links.new(wall.outputs[0], out.inputs[0])
    return mat


def light_material(s, name):
    """Green light with a dimmer: 1 is full, 0 is gone without a trace."""
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    nodes.clear()
    emission = nodes.new("ShaderNodeEmission")
    emission.inputs["Color"].default_value = (*s.GREEN, 1)
    dimmer = nodes.new("ShaderNodeMixShader")
    links.new(nodes.new("ShaderNodeBsdfTransparent").outputs[0], dimmer.inputs[1])
    links.new(emission.outputs[0], dimmer.inputs[2])
    out = nodes.new("ShaderNodeOutputMaterial")
    links.new(dimmer.outputs[0], out.inputs[0])
    return mat, dimmer.inputs[0]


def build(s):
    s.camera(azimuth=AZIMUTH, elevation=20, target=(0, 0, -0.06))
    s.lights(azimuth=AZIMUTH, green=0.12, key=1.2)

    parts = [s.sphere((0, 0, 0), 0.085, s.chrome())]  # the event: here and now
    glass = thin_glass(tint=0.8, ior=1.7, haze=(0.02, 0.45))
    for side in (1, -1):  # future, past
        s.lathe([(0, 0), (HEIGHT, side * HEIGHT)], glass, steps=256)
        # Equal steps of time: light has gone one, two light years
        for step, thickness in ((1, 0.012), (2, 0.026)):
            r = HEIGHT * step / 2
            parts.append(s.torus((0, 0, side * r), r, thickness, s.chrome()))

    # The line comes out of the dark and goes back into it: nobody's life starts at the rim
    mat, dimmer = light_material(s, "WorldLine")
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    place, height = nodes.new("ShaderNodeNewGeometry"), nodes.new("ShaderNodeSeparateXYZ")
    links.new(place.outputs["Position"], height.inputs[0])
    distance = nodes.new("ShaderNodeMath")
    distance.operation = "ABSOLUTE"
    links.new(height.outputs["Z"], distance.inputs[0])
    fade = nodes.new("ShaderNodeMapRange")
    fade.interpolation_type = "SMOOTHSTEP"
    fade.inputs["From Min"].default_value = HEIGHT
    fade.inputs["From Max"].default_value = 0.55 * HEIGHT
    links.new(distance.outputs[0], fade.inputs["Value"])
    links.new(fade.outputs[0], dimmer)
    line = s.tube([world_line(HEIGHT * (i / 40 - 1)) for i in range(81)], 0.013, mat)

    mat, dimmer = light_material(s, "Flash")
    front = s.torus((0, 0, 0), 1, RING, mat)
    traveller = s.sphere((0, 0, 0), 0.034, mat)
    # The cones mirror the studio lights, but not each other's parts: that would be a muddle
    for part in (*parts, line, front, traveller):
        part.visible_glossy = False
    unit = np.empty(len(front.data.vertices) * 3, dtype=np.float32)
    front.data.vertices.foreach_get("co", unit)

    state = {"front": front, "unit": unit.reshape(-1, 3), "dimmer": dimmer, "traveller": traveller}
    animate(state, 0)
    return state


def animate(state, t):
    # The clock starts inside the chrome ball, where the birth of the ring is hidden;
    # frame 0 is well under way, because it is also the still picture
    clock = (t + 0.64) % 1
    now = 0.04 + 0.94 * clock * HEIGHT
    # Rebuilt instead of scaled, so the ring gets wider but not thicker
    ring = state["unit"].copy()
    outwards = ring[:, :2] / np.linalg.norm(ring[:, :2], axis=1, keepdims=True)
    ring[:, :2] += outwards * (now - 1)
    ring[:, 2] += now
    mesh = state["front"].data
    mesh.vertices.foreach_set("co", ring.ravel())
    mesh.update()
    fade = min(1, (1 - clock) / 0.3)
    state["dimmer"].default_value = fade * fade * (3 - 2 * fade)
    # Same moment, same height: the traveller is always inside the ring
    state["traveller"].location = world_line(now)
