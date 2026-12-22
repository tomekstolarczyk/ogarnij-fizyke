"""A heavy sphere bends a net, a small planet orbits in the well and obeys Kepler:
the sphere sits in the focus of the ellipse and the planet is faster when it is closer."""

import math

import numpy as np

HOOP = 1.0
WIRE = 0.008
STAR = 0.30
PLANET = 0.056
CONTACT = 0.273  # the net leaves the sphere at this distance from the axis
LIFT = 0.05  # moves everything up, so that the well does not pull the picture down

SEMI_MAJOR, ECCENTRICITY = 0.64, 0.28
APSIS = math.radians(200)  # direction of the closest point of the orbit
START = 0.35  # where the planet is at t = 0, as a fraction of the period
TAIL = 0.7  # length of the light trail, also in periods

# The net is Newton's potential -k / r. k follows from the slope: the net has to leave
# the sphere without a kink
_REACH = STAR + WIRE
_K = CONTACT**3 / math.sqrt(_REACH**2 - CONTACT**2)
STAR_Z = _K - _K / CONTACT + math.sqrt(_REACH**2 - CONTACT**2) + LIFT


def _well(r):
    """Height of the net at distance r: it hugs the sphere, then rises like -k / r up to the hoop."""
    hugging = STAR_Z - np.sqrt(np.maximum(_REACH**2 - r**2, 0))
    return np.where(r < CONTACT, hugging, LIFT + _K - _K / np.maximum(r, CONTACT))


def _ride(plan):
    """Height of the planet's centre when it touches the net. On a slope it sits a bit higher."""
    slope = _K / abs(plan) ** 2
    return _well(abs(plan)) + (PLANET + WIRE) * np.hypot(1, slope)


def _dent(distance):
    """The planet has mass too, so it makes a small dent of its own."""
    return 0.05 * (1 + (distance / 0.07) ** 2) ** -1.5


def _orbit(t):
    """Position in the plane after t periods: Kepler's equation solved by Newton's method."""
    mean = 2 * np.pi * np.asarray(t, dtype=float)
    e = mean
    for _ in range(8):
        e = e - (e - ECCENTRICITY * np.sin(e) - mean) / (1 - ECCENTRICITY * np.cos(e))
    x = SEMI_MAJOR * (np.cos(e) - ECCENTRICITY)
    y = SEMI_MAJOR * math.sqrt(1 - ECCENTRICITY**2) * np.sin(e)
    return (x + 1j * y) * np.exp(1j * APSIS)


def _set_points(curve, plan, height):
    points = np.column_stack([plan.real, plan.imag, height, np.ones(len(plan))])
    curve.splines[0].points.foreach_set("co", points.ravel())
    curve.update_tag()


def build(s):
    s.camera(azimuth=-24, elevation=26, blur=0.5)
    s.lights(azimuth=-24, key=1.8, green=0.15)

    s.torus((0, 0, LIFT), HOOP, 0.024, s.chrome())
    s.sphere((0, 0, STAR_Z), STAR, s.chrome(), segments=192)

    # Square net cut to the circle. Positions in the plane are complex numbers x + iy
    net = []
    for offset in np.linspace(-HOOP, HOOP, 15)[1:-1]:
        half = math.sqrt(HOOP**2 - offset**2)
        line = np.linspace(-half, half, 160)
        for plan in (line + 1j * offset, offset + 1j * line):
            wire = s.tube(np.zeros((len(plan), 3)), WIRE, s.steel())
            net.append((wire.data, plan))

    planet = s.sphere((0, 0, 0), PLANET, s.glow(9))
    trail = s.tube(np.zeros((200, 3)), 1.0, s.glow(4))
    # Thickness is set point by point: the trail thins out towards its end
    age = np.linspace(0, 1, 200)
    trail.data.splines[0].points.foreach_set("radius", 0.0075 * (1 - age) ** 0.8 + 0.0002)

    state = {"net": net, "planet": planet, "trail": trail.data}
    animate(state, 0)
    return state


def animate(state, t):
    t += START
    planet = _orbit(t)
    state["planet"].location = (planet.real, planet.imag, _ride(planet) - _dent(0))

    for curve, plan in state["net"]:
        # The hoop is stiff, so the dent has to fade before it gets there
        fade = np.clip((HOOP - abs(plan)) / 0.2, 0, 1)
        _set_points(curve, plan, _well(abs(plan)) - _dent(abs(plan - planet)) * fade)

    # Where the planet has been. Equal times, so the trail is stretched where it was fast
    age = np.linspace(0, TAIL, 200)
    path = _orbit(t - age)
    _set_points(state["trail"], path, _ride(path) - _dent(0) * np.exp(-30 * age))
