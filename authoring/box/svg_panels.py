"""Vector visibility for flat material panels, ordered by genuine projected overlap."""

import math
from collections import defaultdict

import numpy as np


def cross(a, b):
    return a[0] * b[1] - a[1] * b[0]


def clip(poly, a, b, sign):
    out = []
    for i, p in enumerate(poly):
        q = poly[(i + 1) % len(poly)]
        dp = sign * cross(b - a, p - a)
        dq = sign * cross(b - a, q - a)
        if dp >= -1e-7:
            out.append(p)
        if (dp > 1e-7 and dq < -1e-7) or (dp < -1e-7 and dq > 1e-7):
            out.append(p + (q - p) * dp / (dp - dq))
    return out


def overlap(a, b):
    if np.any(a.max(axis=0) <= b.min(axis=0) + 1e-6) or np.any(
        b.max(axis=0) <= a.min(axis=0) + 1e-6
    ):
        return None
    p = list(a)
    sgn = np.sign(cross(b[1] - b[0], b[2] - b[0]))
    for i in range(3):
        p = clip(p, b[i], b[(i + 1) % 3], sgn)
        if len(p) < 3:
            return None
    area = abs(
        sum(cross(p[i] - p[0], p[(i + 1) % len(p)] - p[0]) for i in range(1, len(p)))
    )
    return np.mean(p, axis=0) if area > 0.0001 else None


def fmt(x):
    return f"{x:.2f}".rstrip("0").rstrip(".")


def polygon_path(ids, original, proj):
    edges = {}
    points = {}
    for i in ids:
        for j in range(3):
            a = tuple(original[i, j])
            b = tuple(original[i, (j + 1) % 3])
            points[a] = proj[i, j, :2]
            if (b, a) in edges:
                del edges[b, a]
            else:
                edges[a, b] = 1
    result = []
    while edges:
        a, b = next(iter(edges))
        start = a
        loop = [a]
        while True:
            del edges[a, b]
            if b == start:
                break
            loop.append(b)
            a, b = next(pair for pair in edges if pair[0] == b)
        result.append("M" + "L".join(" ".join(map(fmt, points[p])) for p in loop) + "Z")
    return "".join(result)


def hatch(triangles, spacing=8):
    # Merge runs along x+y=k across adjacent triangles. Each result is plain
    # vector geometry, so inline and printed copies never share SVG IDs.
    spans = defaultdict(list)
    for tri in triangles:
        sums = tri.sum(axis=1)
        for k in range(
            math.ceil(min(sums) / spacing) * spacing,
            math.ceil(max(sums) / spacing) * spacing,
            spacing,
        ):
            hits = []
            for i, a in enumerate(sums):
                j = (i + 1) % 3
                b = sums[j]
                if min(a, b) <= k < max(a, b):
                    t = (k - a) / (b - a)
                    hits.append(tri[i, 0] + t * (tri[j, 0] - tri[i, 0]))
            if len(hits) == 2:
                spans[k].append(sorted(hits))
    d = []
    for k, runs in spans.items():
        merged = []
        for a, b in sorted(runs):
            if merged and a <= merged[-1][1] + 0.01:
                merged[-1][1] = max(b, merged[-1][1])
            else:
                merged.append([a, b])
        for a, b in merged:
            if b - a > 0.1:
                d.append(f"M{fmt(a)} {fmt(k - a)}L{fmt(b)} {fmt(k - b)}")
    return (
        '<path d="' + "".join(d) + '" fill="none" stroke="#51645c" stroke-width="1.3"/>'
    )


def paint(original, proj, styles):
    # Group only coplanar panels that share colour, paper layer, and role.
    groups = defaultdict(list)
    planes = {}
    for i, (tri, style) in enumerate(zip(proj, styles)):
        matrix = np.c_[tri[:, :2], np.ones(3)]
        if abs(np.linalg.det(matrix)) < 1e-5:
            continue
        plane = np.linalg.solve(matrix, tri[:, 2])
        planes[i] = plane
        groups[(*style, tuple(plane.round(8)))].append(i)
    keys = list(groups)
    order = {k: set() for k in keys}
    for ki, k in enumerate(keys):
        for l in keys[ki + 1 :]:
            ahead = None
            for i in groups[k]:
                for j in groups[l]:
                    o = overlap(proj[i, :, :2], proj[j, :, :2])
                    if o is None:
                        continue
                    delta = (planes[i] - planes[j]) @ [*o, 1]
                    tr = (
                        k
                        if delta > 1e-8
                        else l
                        if delta < -1e-8
                        else k
                        if k[2] > l[2]
                        else l
                    )
                    if ahead is not None and ahead != tr:
                        raise AssertionError(("crossing patches", k, l))
                    ahead = tr
            if ahead is not None:
                order[ahead].add(l if ahead == k else k)
    result = []
    while order:
        k = next((x for x, v in order.items() if not v), None)
        if k is None:
            raise AssertionError("Cyclic panel visibility")
        _, col, _, moving, _ = k
        path = polygon_path(groups[k], original, proj)
        result.append(
            f'<path d="{path}" fill="{col}" stroke="#3b5047" stroke-width="1.5" stroke-linejoin="round"/>'
        )
        if moving:
            result.append(hatch([proj[i, :, :2] for i in groups[k]]))
        del order[k]
        for v in order.values():
            v.discard(k)
    return "".join(result)
