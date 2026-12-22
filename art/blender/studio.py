"""The black studio: one camera, one light setup and one set of materials shared
by all 17 artefacts, so they look like a single collection.

Units are metres in name only: every artefact should fit in a sphere of radius 1
around the origin, the camera is set up for exactly that.
"""

import math

import bpy
import numpy as np
from mathutils import Matrix, Vector


def _linear(hex_color):
    """sRGB hex (what CSS uses) to the linear RGB that Blender calculates with."""
    channels = [int(hex_color[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in channels)


GREEN = _linear("#2ee66b")
CHALK = _linear("#f2efe7")


# --- scene -----------------------------------------------------------------


def reset(size=1600, samples=256):
    """Empty scene with Cycles on the GPU and a transparent background."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"

    prefs = bpy.context.preferences.addons["cycles"].preferences
    for kind in ("OPTIX", "CUDA", "HIP", "METAL"):
        try:
            prefs.compute_device_type = kind
        except TypeError:
            continue
        prefs.get_devices()
        if any(d.type == kind for d in prefs.devices):
            for device in prefs.devices:
                device.use = device.type == kind
            scene.cycles.device = "GPU"
            break

    cycles = scene.cycles
    cycles.samples = samples
    cycles.use_adaptive_sampling = True
    cycles.adaptive_threshold = 0.01
    cycles.use_denoising = True
    cycles.max_bounces = 24
    cycles.glossy_bounces = 12
    cycles.transmission_bounces = 20
    cycles.transparent_max_bounces = 24
    cycles.sample_clamp_indirect = 12
    cycles.film_transparent_glass = True
    cycles.blur_glossy = 0.2

    render = scene.render
    render.resolution_x = render.resolution_y = size
    render.film_transparent = True
    render.use_persistent_data = True
    render.image_settings.file_format = "PNG"
    render.image_settings.color_mode = "RGBA"
    render.image_settings.color_depth = "16"

    # Keeps saturated colours saturated, so our green stays our green
    scene.view_settings.view_transform = "Khronos PBR Neutral"

    return scene


def camera(azimuth=-28, elevation=20, lens=110, fit=1.0, target=(0, 0, 0), blur=0.0):
    """Orbit camera. fit=1 frames a sphere of radius 1 with a small margin.
    blur > 0 adds depth of field (0.5 is subtle), sharp at the target."""
    data = bpy.data.cameras.new("Camera")
    data.lens = lens
    distance = fit * 1.14 / math.sin(math.atan(data.sensor_width / 2 / lens))
    a, e = math.radians(azimuth), math.radians(elevation)
    direction = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
    cam = bpy.data.objects.new("Camera", data)
    cam.location = Vector(target) + direction * distance
    cam.rotation_euler = (-direction).to_track_quat("-Z", "Y").to_euler()
    if blur:
        data.dof.use_dof = True
        data.dof.focus_distance = distance
        data.dof.aperture_fstop = 0.5 / blur
    bpy.context.collection.objects.link(cam)
    bpy.context.scene.camera = cam
    return cam


# Softboxes of the studio, painted on the inside of a sphere around the object.
# (azimuth, elevation, half width, half height) in degrees; azimuth 0 is straight
# behind the camera, negative is to the left. "ramp" dims one side of the box, so
# chrome gets a gradient instead of a flat white shape. "edge" is how soft the
# border is, as a fraction of the half size.
SOFTBOXES = [
    dict(az=-58, el=36, w=40, h=30, power=2.3, ramp=(0.9, 0.35), edge=0.22),  # key
    dict(az=66, el=8, w=8, h=60, power=3.6, ramp=(0.0, 0.4), edge=0.4),  # strip
    dict(az=30, el=72, w=80, h=12, power=1.7, ramp=(0.6, 0.0), edge=0.5),  # lid
    dict(az=-112, el=-6, w=7, h=48, power=1.9, ramp=(0.0, 0.5), edge=0.5),  # left edge
    dict(az=0, el=-58, w=85, h=22, power=0.22, ramp=(0.0, 0.7), edge=0.95),  # floor bounce
    dict(az=128, el=2, w=24, h=56, power=3.4, ramp=(0.3, 0.3), edge=0.6, green=True),  # rim
    dict(az=-150, el=-24, w=20, h=22, power=2.0, ramp=(0.0, 0.0), edge=0.8, green=True),
]


def _paint_environment(green, key, camera_azimuth, width=2048):
    """Equirectangular light map as a numpy array, height x width x RGBA."""
    height = width // 2
    # Cycles puts +X in the middle column and -Y three quarters to the right.
    # Turned into "degrees to the right of the camera", see SOFTBOXES.
    column = (np.arange(width) + 0.5) / width * 360 - 180
    azimuth = (90 - camera_azimuth - column + 180) % 360 - 180
    elevation = (np.arange(height) + 0.5) / height * 180 - 90
    az, el = np.meshgrid(azimuth, elevation)

    # Void: nearly black, a touch brighter towards the horizon
    base = 0.012 + 0.03 * np.exp(-((el / 26) ** 2))
    pixels = np.ones((height, width, 4), dtype=np.float32)
    for channel, tint in enumerate((0.88, 1.0, 0.94)):
        pixels[..., channel] = base * tint

    def smooth(x):
        x = np.clip(x, 0, 1)
        return x * x * (3 - 2 * x)

    for box in SOFTBOXES:
        x = ((az - box["az"] + 180) % 360 - 180) / box["w"]
        y = (el - box["el"]) / box["h"]
        mask = smooth((1 - np.abs(x)) / box["edge"]) * smooth((1 - np.abs(y)) / box["edge"])
        ramp_x, ramp_y = box["ramp"]
        shade = (1 - ramp_x * smooth((x + 1) / 2)) * (1 - ramp_y * smooth((1 - y) / 2))
        is_green = box.get("green")
        power = box["power"] * (green if is_green else key)
        color = GREEN if is_green else (1.0, 0.985, 0.955)
        for channel in range(3):
            pixels[..., channel] += mask * shade * power * color[channel]
    return pixels


def lights(green=1.0, key=1.0, azimuth=-28):
    """Lights the scene. Pass the camera's azimuth, so the light stays put relative to it."""
    pixels = _paint_environment(green, key, azimuth)
    height, width = pixels.shape[:2]
    image = bpy.data.images.new("Studio", width, height, float_buffer=True, is_data=True)
    image.pixels.foreach_set(pixels.ravel())
    image.update()

    world = bpy.data.worlds.new("Studio")
    bpy.context.scene.world = world
    world.use_nodes = True
    nodes, links = world.node_tree.nodes, world.node_tree.links
    texture = nodes.new("ShaderNodeTexEnvironment")
    texture.image = image
    links.new(texture.outputs[0], nodes["Background"].inputs[0])


# --- materials -------------------------------------------------------------


def _principled(name, **inputs):
    existing = bpy.data.materials.get(name)
    if existing:
        return existing
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    for key, value in inputs.items():
        bsdf.inputs[key].default_value = value
    return mat


def chrome():
    return _principled("Chrome", **{"Base Color": (0.86, 0.88, 0.87, 1), "Metallic": 1.0, "Roughness": 0.045})


def black_chrome():
    return _principled("BlackChrome", **{"Base Color": (0.09, 0.1, 0.095, 1), "Metallic": 1.0, "Roughness": 0.09})


def steel():
    """Brushed, softer than chrome: for parts that should not steal attention."""
    return _principled("Steel", **{"Base Color": (0.42, 0.44, 0.43, 1), "Metallic": 1.0, "Roughness": 0.28})


def rubber():
    mat = bpy.data.materials.get("Rubber")
    if mat:
        return mat
    mat = _principled("Rubber", **{"Base Color": (0.026, 0.029, 0.027, 1), "Roughness": 0.4, "Specular IOR Level": 1.0})
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    noise = nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 240
    bump = nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.08
    bump.inputs["Distance"].default_value = 0.01
    links.new(noise.outputs[0], bump.inputs["Height"])
    links.new(bump.outputs[0], nodes["Principled BSDF"].inputs["Normal"])
    return mat


def gloss_black():
    """Ferrofluid, piano black. Metallic on purpose: a plain black plastic would
    reflect only 4% of the softboxes and vanish on a black page."""
    return _principled("GlossBlack", **{"Base Color": (0.17, 0.185, 0.178, 1), "Metallic": 1.0, "Roughness": 0.05})


def glass(tint=(1, 1, 1), name="Glass", roughness=0.0, ior=1.47):
    return _principled(
        name,
        **{"Base Color": (*tint, 1), "Transmission Weight": 1.0, "Roughness": roughness, "IOR": ior},
    )


def smoked_glass():
    return glass((0.30, 0.35, 0.325), "SmokedGlass")


def green_glass():
    return glass((0.16, 0.92, 0.38), "GreenGlass")


def glow(light=9.0, color=GREEN, name="Glow"):
    """The one green light. The camera sees our exact green, while the surroundings
    get as much light as `light` says; otherwise the lamp would burn out to white."""
    key = f"{name}{light}"
    mat = bpy.data.materials.get(key)
    if mat:
        return mat
    mat = bpy.data.materials.new(key)
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    nodes.clear()
    out = nodes.new("ShaderNodeOutputMaterial")
    emission = nodes.new("ShaderNodeEmission")
    emission.inputs[0].default_value = (*color, 1)
    path = nodes.new("ShaderNodeLightPath")
    strength = nodes.new("ShaderNodeMapRange")
    strength.inputs["To Min"].default_value = light
    strength.inputs["To Max"].default_value = 1.0
    links.new(path.outputs["Is Camera Ray"], strength.inputs["Value"])
    links.new(strength.outputs[0], emission.inputs[1])
    links.new(emission.outputs[0], out.inputs[0])
    return mat


# --- shapes ----------------------------------------------------------------


def _finish(obj, mat, smooth=True):
    if mat:
        obj.data.materials.clear()
        obj.data.materials.append(mat)
    if smooth and obj.type == "MESH":
        obj.data.shade_smooth()
    return obj


def sphere(center=(0, 0, 0), radius=0.1, mat=None, segments=96):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=segments // 2, radius=radius, location=center)
    return _finish(bpy.context.object, mat)


def torus(center=(0, 0, 0), radius=0.5, thickness=0.02, mat=None, rotation=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(
        major_radius=radius, minor_radius=thickness, major_segments=256, minor_segments=32, location=center, rotation=rotation
    )
    return _finish(bpy.context.object, mat)


def bevel(obj, width=0.01, segments=5):
    """Rounded edges: a perfectly sharp edge never catches light and looks fake."""
    mod = obj.modifiers.new("Bevel", "BEVEL")
    mod.width = width
    mod.segments = segments
    mod.limit_method = "ANGLE"
    mod.angle_limit = math.radians(35)
    mod.harden_normals = True
    return obj


def cylinder(start, end, radius=0.1, mat=None, edge=0.01, segments=128):
    """Cylinder between two points."""
    a, b = Vector(start), Vector(end)
    bpy.ops.mesh.primitive_cylinder_add(vertices=segments, radius=radius, depth=(b - a).length, location=(a + b) / 2)
    obj = bpy.context.object
    obj.rotation_euler = (b - a).to_track_quat("Z", "Y").to_euler()
    _finish(obj, mat)
    if edge:
        bevel(obj, min(edge, radius * 0.9))
    return obj


def box(center=(0, 0, 0), size=(1, 1, 1), mat=None, edge=0.02, rotation=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=center, rotation=rotation)
    obj = bpy.context.object
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    _finish(obj, mat)
    if edge:
        bevel(obj, edge)
    return obj


def tube(points, radius=0.01, mat=None, closed=False, smooth=True):
    """Round wire through a list of points (orbits, springs, cables, rails)."""
    curve = bpy.data.curves.new("Tube", "CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = radius
    curve.bevel_resolution = 10
    curve.use_fill_caps = True
    spline = curve.splines.new("NURBS" if smooth else "POLY")
    spline.points.add(len(points) - 1)
    for i, p in enumerate(points):
        spline.points[i].co = (*p, 1)
    spline.use_cyclic_u = closed
    if smooth:
        spline.order_u = 4
        spline.use_endpoint_u = not closed
        spline.resolution_u = 6
    obj = bpy.data.objects.new("Tube", curve)
    bpy.context.collection.objects.link(obj)
    if mat:
        curve.materials.append(mat)
    return obj


def lathe(profile, mat=None, steps=160, center=(0, 0, 0)):
    """Solid of revolution around Z from (radius, z) points: bulbs, weights, lenses."""
    verts, faces = [], []
    for s in range(steps):
        angle = 2 * math.pi * s / steps
        verts += [(r * math.cos(angle), r * math.sin(angle), z) for r, z in profile]
    n = len(profile)
    for s in range(steps):
        for i in range(n - 1):
            a, b = s * n + i, ((s + 1) % steps) * n + i
            faces.append((a, b, b + 1, a + 1))
    mesh = bpy.data.meshes.new("Lathe")
    mesh.from_pydata(verts, [], faces)
    obj = bpy.data.objects.new("Lathe", mesh)
    obj.location = center
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.remove_doubles(threshold=1e-5)
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode="OBJECT")
    return _finish(obj, mat)


def group(*objects):
    """Parent objects to one empty, so they can be moved or spun together."""
    empty = bpy.data.objects.new("Group", None)
    bpy.context.collection.objects.link(empty)
    for obj in objects:
        obj.parent = empty
    return empty


def tilt(obj, x=0, y=0, z=0):
    """Rotate around the world origin, in degrees."""
    rotation = Matrix.Rotation(math.radians(z), 4, "Z") @ Matrix.Rotation(math.radians(y), 4, "Y") @ Matrix.Rotation(math.radians(x), 4, "X")
    obj.matrix_world = rotation @ obj.matrix_world
    return obj
