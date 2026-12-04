"""Verify the orbit mesh against the finished square. Pass --write to regenerate."""

import argparse
import json
from collections import defaultdict
from pathlib import Path

import numpy as np
from render import MESH, check, state


def side_rank(role, original, normal, direction):
    """Contact order from inside a full box, inverted for the exterior."""
    # The collar and attached end tongue cover the end gussets and floor.
    part = role.removeprefix("near-").removeprefix("far-")
    rank = {
        "floor": 0,
        "wall": 0,
        "end": 0,
        "gusset-a": 2,
        "gusset-b": 1,
        "wing": 3,
        "collar": 4,
        "tongue": 4,
    }[part]
    if abs(original[:, 0].mean()) > 2:
        # The folded side overlays the light face of its underlying sheet.
        rank += 0.25 if np.dot(normal, direction) < 0 else -0.25
    return rank


def exposed_uv(side, ids, inside, folded, roles, positions):
    order = []
    for idx in ids:
        tri = folded[idx]
        normal = np.cross(tri[1] - tri[0], tri[2] - tri[0])
        rank = side_rank(roles[idx], MESH[idx], normal, inside) * side
        order.append((rank, idx))
    assert order and (len(order) == 1 or sorted(order)[-2][0] < max(order)[0])
    idx = max(order)[1]
    tri = folded[idx]
    normal = np.cross(tri[1] - tri[0], tri[2] - tri[0])
    # Determine the nearest sheet by assembly order first. Independently
    # confirm this exposes the colored side on the inside AND outside.
    assert np.dot(normal, inside * side) < 0
    return [
        MESH[idx][
            next(j for j, x in enumerate(folded[idx]) if np.array_equal(x, pt))
        ].tolist()
        for pt in positions
    ]


def make_faces():
    folded, roles = state(90, (90, 180), (90, 180))
    folded = np.round(folded, 8)
    folded[abs(folded) < 1e-8] = 0
    stacks = defaultdict(list)
    for i, tri in enumerate(folded):
        stacks[tuple(sorted(map(tuple, tri)))].append(i)
    assert len(stacks) == 48 and sum(map(len, stacks.values())) == 128
    output = []
    for positions, ids in stacks.items():
        p = np.array(positions)
        # Camera-facing normal for the accessible inner surface of this cell.
        axis = next(i for i in range(3) if np.ptp(p[:, i]) == 0)
        inside = np.zeros(3)
        inside[axis] = 1 if axis == 2 else -p[0, axis]

        front = exposed_uv(1, ids, inside, folded, roles, p)
        back = exposed_uv(-1, ids, inside, folded, roles, p)
        if axis == 2:
            assert all(max(map(abs, t)) <= 1 for t in back)
            assert all(abs(x) + abs(y) >= 1 for x, y in front)
        output.append([p.tolist(), inside.tolist(), front, back])
    return output


def generated():
    def compact(row):
        return (
            json.dumps(row, separators=(",", ":"))
            .replace(".0,", ",")
            .replace(".0]", "]")
        )

    return (
        "// Generated from the finished connected sheet by authoring/box/inspect_mesh.py.\n"
        "// Each patch holds three positions, the inner normal, and the original paper\n"
        "// coordinates of the exposed inner and outer layers, in vertex order.\n"
        "const boxInspectSheet = [\n"
        + "".join("  " + compact(row) + ",\n" for row in make_faces())
        + "];\n"
    )


if __name__ == "__main__":
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("--write", action="store_true")
    target = Path(__file__).resolve().parents[2] / "course" / "box-inspect-sheet.js"
    check()
    data = generated()
    if args.parse_args().write:
        target.write_text(data)
    elif target.read_text() != data:
        raise SystemExit("Inspector mesh differs; review and regenerate with --write.")
    print(
        "128 connected paper panels resolve to 48 non-overlapping two-sided display cells."
    )
