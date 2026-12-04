"""Optional offline authoring source for the traditional masu box diagrams.

Run `python3 authoring/box/render.py` from the repository root to verify the
geometry and compare all diagrams to course/box.js. Add --write to regenerate.
Only this authoring tool uses NumPy (verified with 2.3.5). The course ships the
resulting SVG strings. No dependency is required to build, serve or play them.

Vertices use wall height as their unit. A connected square of diagonal 8
finishes as a 2 by 2 by 1 box. The two opposite end panels use the same
geometry, reflected about the floor center. Paper thickness is zero.
"""

import argparse
import json
import math
from collections import Counter
from functools import lru_cache
from pathlib import Path

import numpy as np
from svg_panels import fmt, hatch, paint


def v(*xyz):
    return np.array(xyz, dtype=float)


def model(theta, turn=0):
    """Floor spans x=-1..1 and y=0..2. The short wall hinges on y=z=0."""
    t, f = map(math.radians, (theta, turn))
    c, s = math.cos(t), math.sin(t)
    up = v(0, -c, s)
    # The independent rim and tongue creases are used only after the end stands.
    if turn and theta != 90:
        raise ValueError("Raise the end wall first")
    collar = v(0, math.sin(f), math.cos(f)) if turn else up
    tongue = v(0, math.sin(f / 2), math.cos(f / 2)) if turn else up
    O = [v(x, 0, 0) for x in (-1, 1)]
    A = [p + v(0, 0, 1) for p in O]
    B = [p + up for p in O]
    # The paired pleats go into the box. O--D is the square's original diagonal.
    r = c / (1 + s)
    D = [p + v(-p[0] * math.sqrt(max(0, 1 - r * r)), -r, 1) for p in O]
    C = [b + collar for b in B]
    T = (C[0] + C[1]) / 2 + tongue
    faces = {
        "floor": [O[0], O[1], v(1, 2, 0), v(-1, 2, 0)],
        "end": [O[0], O[1], B[1], B[0]],
        "wrap": [B[0], B[1], C[1], C[0]],
        "tip": [C[0], C[1], T],
    }
    for i, side in enumerate(("left", "right")):
        faces["wall-" + side] = [O[i], O[i] + v(0, 2, 0), A[i] + v(0, 2, 0), A[i]]
        faces["gusset-" + side + "-a"] = [O[i], A[i], D[i]]
        faces["gusset-" + side + "-b"] = [O[i], D[i], B[i]]
    return faces, {"O": O, "A": A, "B": B, "D": D, "C": C, "T": T}


def triangles():
    # The diagonals of every grid cell are edges. This explicitly splits the
    # square along all crease lines and preserves a continuous original sheet.
    out = []
    for x in range(-4, 4):
        for y in range(-4, 4):
            q = [(x, y), (x + 1, y), (x + 1, y + 1), (x, y + 1)]
            mid = (x + 0.5, y + 0.5)
            for i, a in enumerate(q):
                t = np.array([a, q[(i + 1) % 4], mid], float)
                if np.abs(t.mean(axis=0)).sum() < 4:
                    out.append(t)
    return np.array(out)


MESH = triangles()


def blintz(p, sides):
    x, y = p
    if "L" in sides and x < -2:
        x = -4 - x
    if "R" in sides and x > 2:
        x = 4 - x
    if "F" in sides and y < -2:
        y = -4 - y
    if "N" in sides and y > 2:
        y = 4 - y
    return np.array([x, y])


def local_end(x, y, marks):
    # Express effective sheet coordinates in the frame of the active end.
    e = abs(y) - 1
    h = abs(x) - 1
    side = 0 if x < 0 else 1
    O, A, B, D, C = (marks[s][side] for s in ("O", "A", "B", "D", "C"))
    if h > 0 and e > 1:
        return B + h * (D - B) + (e - 1) * (C - B), "wing"
    if h > 0:
        if h > e:
            return O + (h - e) * (A - O) + e * (D - O), "gusset-a"
        return O + (e - h) * (B - O) + h * (D - O), "gusset-b"
    shift = np.array([x - O[0], 0, 0])
    if e <= 1:
        return O + shift + e * (B - O), "end"
    if e <= 2:
        return B + shift + (e - 1) * (C - B), "collar"
    return C + shift + (e - 2) * (marks["T"] - sum(marks["C"]) / 2), "tongue"


def mapping(p, beta, ends):
    x, y = blintz(p, "LR")
    h = max(0, abs(x) - 1)
    b = math.radians(beta)
    if beta < 90 or abs(y) <= 1:
        q = np.array([x - np.sign(x) * h * (1 - math.cos(b)), y, h * math.sin(b)])
        return q, ("wall" if h else "floor")
    end = 0 if y < 0 else 1
    q, k = local_end(x, y, ends[end])
    q = q.copy()
    q[1] -= 1
    if end:
        q[1] *= -1
    return q, ("far-" if end == 0 else "near-") + k


def state(beta=90, far=(0, 0), near=(0, 0)):
    marks = [model(*args)[1] for args in (far, near)]
    flat = MESH.reshape(-1, 2)
    pts, idx = np.unique(flat, axis=0, return_inverse=True)
    verts = np.array([mapping(p, beta, marks)[0] for p in pts])
    groups = [mapping(t.mean(axis=0), beta, marks)[1] for t in MESH]
    return verts[idx].reshape(-1, 3, 3), groups


def lengths(mesh):
    return np.linalg.norm(mesh - np.roll(mesh, 1, axis=1), axis=2)


def area(mesh):
    return (
        np.linalg.norm(
            np.cross(mesh[:, 1] - mesh[:, 0], mesh[:, 2] - mesh[:, 0]), axis=1
        ).sum()
        / 2
    )


def check():
    edges = Counter()
    for tri in MESH:
        for i in range(3):
            edges[tuple(sorted((tuple(tri[i]), tuple(tri[(i + 1) % 3]))))] += 1
    assert max(edges.values()) == 2
    for (a, b), count in edges.items():
        if count == 1:
            assert abs(sum(abs(v) for v in (np.array(a) + b) / 2) - 4) < 1e-8
    verts = {tuple(p) for t in MESH for p in t}
    assert len(verts) - len(edges) + len(MESH) == 1
    base = lengths(MESH)
    err = 0
    for corners in ("", "LR", "LRF", "LRFN"):
        m = np.array([[blintz(p, corners) for p in t] for t in MESH])
        err = max(err, abs(lengths(m) - base).max())
        assert np.isclose(area(np.pad(m, ((0, 0), (0, 0), (0, 1)))), 32)
    # The left/right and near/far grid folds are pressed through every
    # blintzed layer, then unfolded. Each maps its whole outer edge to center.
    flattened = np.array([[blintz(p, "LRFN") for p in t] for t in MESH])
    for axis in (0, 1):
        for sign in (-1, 1):
            q = flattened.copy()
            boundary = np.isclose(q[:, :, axis], 2 * sign)
            moving = sign * q[:, :, axis] > 1
            q[:, :, axis][moving] = 2 * sign - q[:, :, axis][moving]
            assert boundary.any() and np.allclose(q[:, :, axis][boundary], 0)
            assert np.allclose(lengths(q), base)
    unvisited = set(range(len(MESH)))
    fringe = [unvisited.pop()]
    incidence = {}
    for i, tri in enumerate(MESH):
        for j in range(3):
            edge = tuple(sorted((tuple(tri[j]), tuple(tri[(j + 1) % 3]))))
            incidence.setdefault(edge, []).append(i)
    while fringe:
        tri = MESH[fringe.pop()]
        for j in range(3):
            key = tuple(sorted((tuple(tri[j]), tuple(tri[(j + 1) % 3]))))
            for neighbor in incidence[key]:
                if neighbor in unvisited:
                    unvisited.remove(neighbor)
                    fringe.append(neighbor)
    assert not unvisited
    configs = [(i, (0, 0), (0, 0)) for i in range(0, 91, 5)]
    for end in (0, 1):
        for pose in [(i, 0) for i in range(0, 91, 2)] + [
            (90, i) for i in range(0, 181, 2)
        ]:
            configs.append((90, pose, (0, 0)) if end == 0 else (90, (90, 180), pose))
    for beta, far, near in configs:
        m, _ = state(beta, far, near)
        err = max(err, abs(lengths(m) - base).max())
        assert np.isclose(area(m), 32) and m[:, :, 2].min() > -1e-8
    far = near = model(90, 180)[1]
    for corner in [[4, 0], [-4, 0], [0, 4], [0, -4]]:
        assert np.allclose(mapping(corner, 90, [far, near])[0], [0, 0, 0])
    semi, _ = state(89.99999, (0, 0), (0, 0))
    upright, _ = state(90, (0, 0), (0, 0))
    assert (
        np.abs(semi - upright).max() < 1e-6
    )  # no discontinuity when the end-fold solver starts
    closed, _ = state(90, (90, 180), (90, 180))
    assert np.allclose(closed.reshape(-1, 3).min(axis=0), [-1, -1, 0]) and np.allclose(
        closed.reshape(-1, 3).max(axis=0), [1, 1, 1]
    )
    assert err < 1e-10
    print(
        f"{len(MESH)} connected material triangles, {len(verts)} vertices, {len(edges)} edges; area 32. {len(configs)} spatial configurations, max edge error {err:.3g}. All four original tips reach the floor center."
    )


def flat_diagram(sides, creases=(), arrows=(), tips=(), moved=(), holds=()):
    vertices = [(-4, 0), (0, -4), (4, 0), (0, 4)]

    def clip(poly, axis, sign):
        result = []
        for i, a in enumerate(poly):
            b = poly[(i + 1) % len(poly)]
            a = np.array(a)
            b = np.array(b)
            da = 2 - sign * a[axis]
            db = 2 - sign * b[axis]
            if da >= 0:
                result.append(a)
            if (da < 0) != (db < 0):
                result.append(a + (b - a) * da / (da - db))
        return result

    defs = {"L": (0, -1), "R": (0, 1), "F": (1, -1), "N": (1, 1)}
    body = vertices
    for side in sides:
        body = clip(body, *defs[side])
    crop = max(
        2.35,
        max(
            max(abs(k) for k in p)
            for p in [*body, *[p for arrow in arrows for p in arrow]]
        )
        + 0.4,
    )

    def xy(p):
        return np.array([185, 150]) + np.array(p) * 138 / crop

    def coords(poly):
        return " ".join(",".join(f"{v:.2f}" for v in xy(p)) for p in poly)

    def pg(poly, color):
        return (
            '<polygon points="'
            + coords(poly)
            + '" fill="'
            + color
            + '" stroke="#314840" stroke-width="1.8"/>'
        )

    def ln(a, b, col="#52645b", dash=False):
        return (
            '<polyline points="'
            + coords((a, b))
            + '" stroke="'
            + col
            + '" fill="none" stroke-width="2" '
            + ('stroke-dasharray="5 4"' if dash else "")
            + "/>"
        )

    art = pg(body, "#f5ecd7")
    seeds = {
        "L": [(-2, -2), (-4, 0), (-2, 2)],
        "R": [(2, -2), (4, 0), (2, 2)],
        "F": [(-2, -2), (0, -4), (2, -2)],
        "N": [(-2, 2), (0, 4), (2, 2)],
    }
    for side in sides:
        art += pg([blintz(p, side) for p in seeds[side]], "#a4c7b9")
    for poly in moved:
        pts = np.array([xy(p) for p in poly])
        art += hatch([pts[[0, j, j + 1]] for j in range(1, len(pts) - 1)])
    for a, b in creases:
        art += ln(a, b, dash=True)
    for p in holds:
        x, y = xy(p)
        art += f'<circle cx="{x}" cy="{y}" r="4.3" fill="none" stroke="white" stroke-width="4"/><circle cx="{x}" cy="{y}" r="4.3" fill="none" stroke="#334d42" stroke-width="2"/>'

    for a, b in arrows:
        art += ln(a, b, "#28463d")
        sa, sb = xy(a), xy(b)
        art += f'<circle cx="{sa[0]}" cy="{sa[1]}" r="3" fill="#263e35"/><circle cx="{sb[0]}" cy="{sb[1]}" r="3.3" fill="white" stroke="#263e35" stroke-width="1.5"/>'
        unit = (sa - sb) / np.linalg.norm(sa - sb)
        perp = np.array([-unit[1], unit[0]])
        pts = [sb + unit * 13 + perp * 4, sb + unit * 4.5, sb + unit * 13 - perp * 4]
        art += (
            '<polyline points="'
            + " ".join(f"{x:.2f},{y:.2f}" for x, y in pts)
            + '" stroke="#28463d" stroke-width="2.4" fill="none"/>'
        )
    for p in tips:
        x, y = xy(p)
        art += f'<circle cx="{x}" cy="{y}" r="3.2" fill="#263e35"/>'
    return '<svg viewBox="0 0 370 300" aria-hidden="true">' + art + "</svg>"


def spatial(
    far, near=(0, 0), beta=90, rotate=False, active="far", hinge=None, outside=False
):
    W, H = 560, 390
    mesh, groups = state(beta, far, near)
    closed = far == (90, 180) and near == (90, 180)
    eye = (
        np.array([0.25, 4.0, 9.0])
        if closed
        else np.array([0.45, 7.2, 9.3])
        if hinge
        else np.array([0.50, 7.7, 6.4])
    )
    if outside:
        eye = np.array([6.0, 2.0, 9.0])
    fw = -eye / np.linalg.norm(eye)
    right = np.cross([0, 0, 1], fw)
    right /= np.linalg.norm(right)
    down = -np.cross(fw, right)

    def transform(p):
        p = np.array(p, copy=True, dtype=float)
        if rotate:
            p[..., :2] *= -1
        d = p - eye
        z = d @ fw
        return np.stack((d @ right / z, d @ down / z, 1 / z), axis=-1)

    raw = transform(mesh)
    # Detail panels retain the central floor and both sidewalls, with the
    # untouched opposite end allowed to run past the near edge of the frame.
    if hinge is None:
        visible = raw
    else:
        active_prefix = active + "-"
        toward = 1 if active == "near" else -1
        keep = []
        for g, orig in zip(groups, MESH):
            adjacent_floor = g == "floor" and toward * orig[:, 1].mean() >= 0
            active_paper = g.startswith(active_prefix)
            if hinge == "O" and g in [
                active_prefix + "tongue",
                active_prefix + "collar",
                active_prefix + "wing",
            ]:
                active_paper = False
            keep.append(active_paper or adjacent_floor)
        visible = raw[keep]
    low = visible[:, :, :2].reshape(-1, 2).min(axis=0)
    high = visible[:, :, :2].reshape(-1, 2).max(axis=0)
    scale = min((W - 60) / (high - low)[0], (H - 35) / (high - low)[1])
    center = (high + low) / 2

    def proj(p):
        q = transform(p)
        q[..., :2] = (q[..., :2] - center) * scale + [W / 2, H / 2]
        return q

    def lab(category, material):
        end, part = (
            category.split("-", 1)
            if category.startswith(("far-", "near-"))
            else ("", category)
        )
        over = abs(material[0]) > 2
        if not end:
            return "floor-apron" if over and part == "floor" else part
        return end + "-" + part

    # Coincident inner paper layers cover earlier layers. Near-side and far-side
    # contact order differ when the completed wall is viewed from its exterior.
    surface_eye_y = eye[1] * (-1 if rotate else 1)

    def style(category, material, world):
        name = lab(category, material)
        part = name.split("-", 1)[1] if name.startswith(("far-", "near-")) else name
        over = abs(material[0]) > 2
        observer = eye * np.array([-1, -1, 1]) if rotate else eye
        normal = np.cross(world[1] - world[0], world[2] - world[0])
        light = np.dot(normal, observer - world.mean(axis=0)) > 0
        color = "#f5ecd7" if light else "#a4c7b9"
        rank = {
            "floor": 0,
            "floor-apron": 0,
            "wall": 2,
            "end": 1,
            "gusset-a": 4,
            "gusset-b": 3,
            "wing": 5,
            "collar": 6,
            "tongue": 7,
        }[part]
        if part in ("wing", "collar") and name.startswith(("near-", "far-")):
            args = far if name.startswith("far-") else near
            if args[1] == 0 and part == "wing":
                rank = 7
        if part not in ("floor", "floor-apron", "wall", "tongue"):
            outside = (name.startswith("far-") and surface_eye_y < -1) or (
                name.startswith("near-") and surface_eye_y > 1
            )
            if outside:
                rank = -rank
        # The folded side triangle overlies the original light face. From
        # below, the base sheet hides that layer; its physical side reverses.
        if over:
            rank += -0.2 if light else 0.2
        carrying = hinge == "B"
        moving = name.startswith(active + "-") and (
            (hinge == "O" and part.startswith("gusset"))
            or (carrying and part in ("collar", "wing", "tongue"))
        )
        return name, color, rank, moving

    projected = proj(mesh)
    styles = [style(gr, t.mean(axis=0), w) for gr, t, w in zip(groups, MESH, mesh)]
    depth = np.full((H, W), -np.inf)
    ranks = np.full((H, W), -100.0)
    owner = np.full((H, W), -1)
    stylemap = {}
    tags = []
    colors = []
    for tri, (name, col, order, moving) in zip(projected, styles):
        key = (name, col)
        if key not in stylemap:
            stylemap[key] = len(tags)
            tags.append(name)
            colors.append(col)
        a, b, c = tri
        ab = b - a
        ac = c - a
        det = ab[0] * ac[1] - ab[1] * ac[0]
        if abs(det) < 1e-8:
            continue
        lo = np.maximum([0, 0], np.floor(tri[:, :2].min(axis=0)).astype(int))
        hi = np.minimum([W, H], np.ceil(tri[:, :2].max(axis=0)).astype(int))
        X, Y = lo
        R, B = hi
        if R <= X or B <= Y:
            continue
        yy, xx = np.mgrid[Y:B, X:R] + 0.5
        u = ((xx - a[0]) * ac[1] - (yy - a[1]) * ac[0]) / det
        w = (ab[0] * (yy - a[1]) - ab[1] * (xx - a[0])) / det
        q = a[2] + u * ab[2] + w * ac[2]
        dz = depth[Y:B, X:R]
        r = ranks[Y:B, X:R]
        hit = (
            (u >= -1e-8)
            & (w >= -1e-8)
            & (w + u <= 1 + 1e-8)
            & ((q > dz + 1e-8) | ((abs(q - dz) < 1e-8) & (order > r)))
        )
        dz[hit] = q[hit]
        r[hit] = order
        owner[Y:B, X:R][hit] = stylemap[key]
    if far == (0, 0) and near == (0, 0) and hinge is None:
        for point, expected in [
            ((0.65, 0.18, 0), "#a4c7b9"),
            ((-0.65, 0.18, 0), "#a4c7b9"),
            ((0.18, 0.65, 0), "#f5ecd7"),
            ((0.18, -0.65, 0), "#f5ecd7"),
        ]:
            x, y, _ = proj(np.array(point))
            assert colors[owner[int(y), int(x)]] == expected
    art = paint(MESH, projected, styles)

    def spot(x, y, r, fill, stroke, width=1):
        return f'<circle cx="{fmt(x)}" cy="{fmt(y)}" r="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{width}"/>'

    if beta == 90 and hinge:
        args = far if active == "far" else near
        _, k = model(*args)

        def globalp(p):
            x, y, z = p
            return np.array([x, (y - 1) * (1 if active == "far" else -1), z])

        # Trace only visible stretches of the hinge, using the independent
        # depth reference to reject portions hidden behind another layer.
        run = []
        for t in np.linspace(0, 1, 301):
            p = globalp(k[hinge][0] * (1 - t) + k[hinge][1] * t)
            x, y, z = proj(p)
            i, j = int(x), int(y)
            seen = 0 <= i < W and 0 <= j < H and z >= depth[j, i] - 0.0003
            if seen:
                run.append((x, y))
            if (not seen or t == 1) and run:
                a, b = run[0], run[-1]
                art += f'<path d="M{fmt(a[0])} {fmt(a[1])}L{fmt(b[0])} {fmt(b[1])}" stroke="#334e47" fill="none" stroke-width="2.6"/>'
                run = []
        # The two marked corner tips approach each other; at the upright
        # position they are intentionally a single coincident landmark.
        for point in k["D"]:
            x, y, z = proj(globalp(point))
            i, j = int(x), int(y)
            if 0 <= i < W and 0 <= j < H and z >= depth[j, i] - 0.001:
                art += spot(x, y, 3.8, "#28382e", "white")
    if closed:
        x, y, q = proj(np.zeros(3))
        i, j = int(x), int(y)
        assert abs(depth[j, i] - q) < 0.00015
        assert all(
            np.count_nonzero(owner == idx) == 0
            for idx, tag in enumerate(tags)
            if "gusset" in tag
        )
        art += spot(x, y, 3.8, "#28382e", "white")
        assert all(colors[idx] == "#a4c7b9" for idx in np.unique(owner[owner >= 0])), (
            "A real closed tray should show its colored face on all visible panels"
        )
    if hinge or (far == (0, 0) and near == (0, 0)):
        # Hold the near half of the floor, away from the working end.
        x, y, q = proj(np.array([-0.35, -0.24 if active == "far" else 0.24, 0]))
        i, j = int(x), int(y)
        on_floor = np.zeros_like(owner, bool)
        for k, tag in enumerate(tags):
            if tag in ("floor", "floor-apron"):
                on_floor |= owner == k
        assert 12 <= i < W - 12 and 12 <= j < H - 12 and abs(depth[j, i] - q) < 0.00025
        assert on_floor[j - 11 : j + 12, i - 11 : i + 12].all(), (
            "not enough clear floor for the hold ring",
            far,
            near,
        )
        art += spot(x, y, 7.5, "none", "white", 5) + spot(
            x, y, 7.5, "none", "#263e35", 2.4
        )
    if outside:
        assert active == "far" and far == (24, 0) and hinge == "O"
        marks = [model(*far)[1], model(*near)[1]]
        contact_uv = np.array([1.54, -1.50])
        p = mapping(contact_uv, beta, marks)[0]
        u = mapping(contact_uv + [0.02, 0], beta, marks)[0] - p
        v = mapping(contact_uv + [0, 0.02], beta, marks)[0] - p
        n = np.cross(u, v)
        n /= np.linalg.norm(n)
        assert np.dot(n, eye - p) < 0  # the backing sheet's exterior faces the viewer
        target = proj(p)
        start = proj(p - 0.55 * n)
        i, j = int(target[0]), int(target[1])
        assert abs(depth[j, i] - target[2]) < 0.0005
        a = start[:2]
        b = target[:2]
        d = (a - b) / np.linalg.norm(a - b)
        perp = np.array([-d[1], d[0]])
        pts = [b + d * 16 + perp * 7, b, b + d * 16 - perp * 7]
        stroke = (
            "M"
            + fmt(a[0])
            + " "
            + fmt(a[1])
            + "L"
            + fmt(b[0])
            + " "
            + fmt(b[1])
            + "M"
            + "L".join(" ".join(map(fmt, k)) for k in pts)
        )
        for color, width in [("white", 7), ("#263e35", 3)]:
            art += f'<path d="{stroke}" fill="none" stroke="{color}" stroke-width="{width}" stroke-linecap="round" stroke-linejoin="round"/>'
    return '<svg viewBox="0 0 560 390" aria-hidden="true">' + art + "</svg>"


def artwork():
    S = lru_cache(None)(spatial)
    cross = [((-4, 0), (4, 0)), ((0, -4), (0, 4))]
    vx = [((x, -2), (x, 2)) for x in (-1, 1)]
    hy = [((-2, y), (2, y)) for y in (-1, 1)]
    l = [(-2, -2), (-4, 0), (-2, 2)]
    f = [(-2, -2), (0, -4), (2, -2)]
    leftstrip = [(-2, -2), (-1, -2), (-1, 2), (-2, 2)]
    nearstrip = [(-2, 1), (2, 1), (2, 2), (-2, 2)]
    stages = {
        "findCenter": flat_diagram(
            "",
            [((-4, 0), (4, 0))],
            [((0, -4), (0, 4))],
            moved=[[(-4, 0), (0, -4), (4, 0)]],
        ),
        "centerMarked": flat_diagram("", cross, tips=[(0, 0)]),
        "foldLeftPoint": flat_diagram(
            "", [((-2, -2), (-2, 2))], [((-4, 0), (0, 0))], moved=[l]
        ),
        "twoSideFlaps": flat_diagram("LR", tips=[(0, 0)]),
        "foldFarPoint": flat_diagram(
            "LR", [((-2, -2), (2, -2))], [((0, -4), (0, 0))], moved=[f]
        ),
        "fourFlaps": flat_diagram("LRFN", tips=[(0, 0)]),
        "creaseSideEdges": flat_diagram(
            "LRFN", [vx[0]], [((-2, 0), (0, 0))], moved=[leftstrip]
        ),
        "markedSideEdges": flat_diagram("LRFN", vx),
        "creaseEndEdges": flat_diagram(
            "LRFN", vx + [hy[1]], [((0, 2), (0, 0))], moved=[nearstrip]
        ),
        "markedFloor": flat_diagram("LRFN", vx + hy),
        "unfoldEndFlaps": flat_diagram(
            "LRFN",
            vx + hy,
            [((0, -0.12), (0, -4)), ((0, 0.12), (0, 4))],
            moved=[[(-2, -2), (0, 0), (2, -2)], [(-2, 2), (0, 0), (2, 2)]],
        ),
        "openedEnds": flat_diagram("LR", vx + hy),
        "holdFloor": flat_diagram("LR", vx + hy, holds=[(0.25, 0.25)]),
        "channel": S((0, 0)),
        "farStart": S((0, 0), hinge="O"),
        "farLift": S((24, 0), hinge="O"),
        "farOutside": S((24, 0), hinge="O", outside=True),
        "farAlmostUp": S((52, 0), hinge="O"),
        "farRim": S((90, 0), hinge="B"),
        "farLocked": S((90, 180)),
        "turnedTray": S((90, 180), rotate=True, active="near"),
        "lastStart": S((90, 180), rotate=True, active="near", hinge="O"),
        "lastLift": S((90, 180), (24, 0), rotate=True, active="near", hinge="O"),
        "lastRim": S((90, 180), (90, 0), rotate=True, active="near", hinge="B"),
        "lastWrap": S((90, 180), (90, 100), rotate=True, active="near", hinge="B"),
        "complete": S((90, 180), (90, 180), rotate=True, active="near"),
    }
    # Three entries always mean Before, an optional discrete middle, and After.
    frame_rows = [
        ["findCenter", None, "centerMarked"],
        ["foldLeftPoint", None, "twoSideFlaps"],
        ["foldFarPoint", None, "fourFlaps"],
        ["creaseSideEdges", None, "markedSideEdges"],
        ["creaseEndEdges", None, "markedFloor"],
        ["unfoldEndFlaps", None, "openedEnds"],
        ["holdFloor", None, "channel"],
        ["farStart", "farLift", "farAlmostUp"],
        ["farAlmostUp", "farRim", "farLocked"],
        ["farLocked", None, "turnedTray"],
        ["lastStart", "lastLift", "lastRim"],
        ["lastRim", "lastWrap", "complete"],
    ]
    intro = "// Traditional masu box. Original lesson text, illustrations and crease geometry.\n// Traditional fold references: https://www.origamiforblinde.dk/en/models/masu.html\n// https://earlychildhood.qld.gov.au/newsResources/Documents/sallys-drawer-masu-box.PDF\n"
    out = [
        intro,
        "// Regenerate with python3 authoring/box/render.py --write (Python + NumPy).\n",
        "// Each drawing is a still. Spatial faces are ordered by projected overlap.\n",
        "const boxArt = (() => {\n  const frames = {\n",
    ]
    for name, value in stages.items():
        value = value.replace(
            "<svg ", '<svg xmlns="http://www.w3.org/2000/svg" focusable="false" ', 1
        )
        value = value.replace("><", ">\n<")
        assert (
            "<image" not in value
            and "data:" not in value
            and "`" not in value
            and 'id="' not in value
        )
        out.append("    " + name + ": `" + value + "`,\n")
    out.extend(["  };\n  const sequence = [\n"])
    for row in frame_rows:
        out.append("    " + json.dumps(row) + ",\n")
    out.extend(
        [
            "  ];\n",
            "  function draw(model, index, phase) {\n",
            "    const [before, middle, after] = sequence[index];\n",
            "    if (phase === 1) return frames[after];\n",
            "    if (phase === .5 && middle) return frames[middle];\n",
            "    return frames[before];\n",
            "  }\n",
            "  function outsideCorner() { return frames.farOutside; }\n",
            "  return {draw, outsideCorner};\n",
            "})();\n",
        ]
    )
    return "".join(out)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--write", action="store_true", help="write the checked-in box artwork"
    )
    args = parser.parse_args()
    check()
    target = Path(__file__).resolve().parents[2] / "course" / "box.js"
    data = artwork()
    if args.write:
        target.write_text(data, encoding="utf-8")
        print("Regenerated course/box.js")
    elif target.read_bytes() != data.encode("utf-8"):
        raise SystemExit(
            "Box artwork differs. Review the geometry and rerun with --write."
        )
    else:
        print("All 26 SVG poses match the checked-in course/box.js.")
