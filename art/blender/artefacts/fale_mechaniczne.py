"""A circular wave on a field of chrome pins. Each pin only goes up and down,
yet the crest travels outwards: a wave carries energy, not matter."""

import math

import bpy
from mathutils import Matrix

AZIMUTH = -24
RINGS = 17  # rings of pins around the middle one, so 35 pins across
PITCH = 0.9 / RINGS
PIN = 0.41 * PITCH  # radius of a pin
WAVELENGTH = 0.42
AMPLITUDE = 0.19
CORE = 0.3  # smooths the middle, where the ideal formula would shoot to infinity


def wave(r, t):
    """Relative amplitude and cosine of the phase at distance r from the source."""
    r = math.hypot(r, CORE)
    # The same energy spreads over a longer and longer ring: amplitude falls like 1/sqrt(r)
    return math.sqrt(CORE / r), math.cos(2 * math.pi * ((r - CORE) / WAVELENGTH - t - 0.35))


def tip_material(s):
    """Chrome that can light up. How much is stored in the alpha of the object's colour,
    so a thousand pins share one material and one mesh."""
    mat = s.chrome().copy()
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    bsdf = nodes["Principled BSDF"]
    bsdf.inputs["Emission Color"].default_value = (*s.GREEN, 1)
    info = nodes.new("ShaderNodeObjectInfo")
    path = nodes.new("ShaderNodeLightPath")
    # Like s.glow: the camera sees our exact green, the neighbours get more light
    strength = nodes.new("ShaderNodeMapRange")
    strength.inputs["To Max"].default_value = 0.9
    strength.inputs["To Min"].default_value = 5
    links.new(path.outputs["Is Camera Ray"], strength.inputs["Value"])
    product = nodes.new("ShaderNodeMath")
    product.operation = "MULTIPLY"
    links.new(info.outputs["Alpha"], product.inputs[0])
    links.new(strength.outputs[0], product.inputs[1])
    links.new(product.outputs[0], bsdf.inputs["Emission Strength"])
    return mat


def build(s):
    s.camera(azimuth=AZIMUTH, elevation=26, target=(0, 0, -0.16))
    s.lights(azimuth=AZIMUTH, green=0.25, key=1.3)

    # One pin made of two meshes, shared by all the copies. The shaft is an open tube one unit
    # long: every pin stretches it to its own length and hides the lower end in the base
    dome = [(PIN * math.cos(a), 1.6 * PIN * math.sin(a)) for a in [math.pi / 20 * i for i in range(10)]]
    shaft = s.lathe([(PIN, -1), (PIN, 0)], s.chrome(), steps=40)
    tip = s.lathe(dome + [(0, 1.6 * PIN)], tip_material(s), steps=40)
    meshes = [shaft.data, tip.data]
    bpy.data.objects.remove(shaft)
    bpy.data.objects.remove(tip)

    # 1, 6, 12, 18... pins per ring: hexagonal packing bent into circles, so that
    # a whole ring rises at once and the edge of the field is round
    places = [(0, 0)]
    for ring in range(1, RINGS + 1):
        places += [(ring * PITCH, math.pi * i / (3 * ring)) for i in range(6 * ring)]
    pins = []
    for r, angle in places:
        # Just long enough to stay in the base on the crest: in the trough a longer one
        # would show under it
        length = 0.21 + AMPLITUDE * wave(r, 0)[0]
        for mesh, stretch in zip(meshes, (length, 1)):
            pin = bpy.data.objects.new("Pin", mesh)
            pin.location = (r * math.cos(angle), r * math.sin(angle), 0)
            pin.scale.z = stretch
            bpy.context.collection.objects.link(pin)
            pins.append((pin, r))

    plate = s.cylinder((0, 0, -0.46), (0, 0, -0.2), 0.96, s.rubber(), 0.04, segments=256)
    trim = s.torus((0, 0, -0.2), 0.96, 0.012, s.chrome())

    # Tipped towards the camera, so the rings of the wave open up
    whole = s.group(plate, trim, *(pin for pin, _ in pins))
    a = math.radians(AZIMUTH)
    whole.matrix_world = Matrix.Rotation(math.radians(16), 4, (math.cos(a), math.sin(a), 0))

    state = {"pins": pins}
    animate(state, 0)
    return state


def animate(state, t):
    for pin, r in state["pins"]:
        amplitude, phase = wave(r, t)
        pin.location.z = AMPLITUDE * amplitude * phase
        # Only the crest shines, weaker as the energy spreads; it lights up on leaving the middle
        light = max(0, phase) ** 8 * amplitude**6 * min(1, r / 0.2) ** 2
        pin.color = (0, 0, 0, light)
