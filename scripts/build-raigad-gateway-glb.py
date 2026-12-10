#!/usr/bin/env python3
"""Build an interpretive Raigad Maha Darwaja hero asset.

This is a stylized, evidence-led gateway kit, not a measured reconstruction.
Run with: python -m pip install trimesh numpy scipy && python scripts/build-raigad-gateway-glb.py
"""
from collections import defaultdict
from pathlib import Path
import math
import numpy as np
import trimesh

OUT = Path("public/models/forts/raigad-gateway-kit.glb")
COLORS = {
    "basalt": (77, 72, 63, 255),
    "stone": (111, 96, 77, 255),
    "stone_light": (145, 125, 97, 255),
    "stone_warm": (128, 103, 76, 255),
    "shadow": (31, 28, 24, 255),
    "timber": (63, 43, 30, 255),
    "wood": (92, 59, 37, 255),
    "wood_light": (126, 83, 49, 255),
    "iron": (47, 47, 42, 255),
    "brass": (166, 126, 66, 255),
    "relief": (157, 132, 96, 255),
}
groups = defaultdict(list)

def add(mesh, material):
    mesh.remove_unreferenced_vertices()
    mesh.fix_normals()
    mesh.visual.face_colors = np.tile(np.array(COLORS[material], dtype=np.uint8), (len(mesh.faces), 1))
    groups[material].append(mesh)

def box(pos, size, material, rotation=None):
    mesh = trimesh.creation.box(extents=size)
    if rotation is not None:
        mesh.apply_transform(rotation)
    mesh.apply_translation(pos)
    add(mesh, material)

def cylinder_y(pos, radius, height, material, sections=12):
    mesh = trimesh.creation.cylinder(radius=radius, height=height, sections=sections)
    mesh.apply_transform(trimesh.transformations.rotation_matrix(math.pi / 2, [1, 0, 0]))
    mesh.apply_translation(pos)
    add(mesh, material)

def ellipsoid(pos, scale, material, rotation=None):
    mesh = trimesh.creation.icosphere(subdivisions=2, radius=1.0)
    mesh.apply_scale(scale)
    if rotation is not None:
        mesh.apply_transform(rotation)
    mesh.apply_translation(pos)
    add(mesh, material)

def arch_block(start, end, outer=1.76, inner=1.12, center_y=1.16, depth=1.02, material="stone"):
    # A six-sided voussoir prism with a real wedge profile, not a flat decal.
    def p(radius, angle):
        return (radius * math.cos(angle), center_y + radius * math.sin(angle))
    a, b = p(outer, start), p(outer, end)
    c, d = p(inner, end), p(inner, start)
    front, back = -depth / 2, depth / 2
    vertices = [
        [a[0], a[1], front], [b[0], b[1], front],
        [c[0], c[1], front], [d[0], d[1], front],
        [a[0], a[1], back], [b[0], b[1], back],
        [c[0], c[1], back], [d[0], d[1], back],
    ]
    faces = [
        [0, 1, 2], [0, 2, 3], [4, 7, 6], [4, 6, 5],
        [0, 4, 5], [0, 5, 1], [3, 2, 6], [3, 6, 7],
        [0, 3, 7], [0, 7, 4], [1, 5, 6], [1, 6, 2],
    ]
    add(trimesh.Trimesh(vertices=vertices, faces=faces, process=True), material)

def lotus_relief(cx, cy, z, radius=0.42):
    # Eight raised petals and a central boss form a restrained lotus medallion.
    for index in range(8):
        angle = index * math.tau / 8
        x = cx + math.cos(angle) * radius * .43
        y = cy + math.sin(angle) * radius * .43
        rot = trimesh.transformations.rotation_matrix(angle, [0, 0, 1])
        ellipsoid((x, y, z), (radius * .22, radius * .48, .055), "relief", rot)
    ellipsoid((cx, cy, z - .018), (radius * .22, radius * .22, .075), "brass")

# Recessed passage and dark reveal.
box((0, 1.52, .12), (2.34, 3.04, .22), "shadow")
box((0, .11, 0), (5.95, .22, 1.7), "basalt")
box((0, .23, -.08), (2.5, .12, 1.36), "stone_light")

# Uneven dressed masonry piers and staggered side-wall ashlar courses.
for side in (-1, 1):
    x = side * 1.48
    for row in range(5):
        y = .27 + row * .53
        for segment in range(2):
            width = .29 if row % 2 == 0 else .57
            sx = x + (segment - .5) * (.31 if row % 2 == 0 else 0)
            box((sx, y, -.02), (width, .49, 1.16),
                ("stone", "stone_warm", "stone_light")[(row + segment) % 3])
    # Heavy pier caps and a stepped abacus.
    box((x, 2.93, -.02), (.82, .18, 1.42), "stone_light")
    box((x, 3.07, -.02), (.68, .1, 1.28), "basalt")

# Broad facade wings, with staggered joints and a battered base course.
for side in (-1, 1):
    for row in range(6):
        y = .35 + row * .57
        x = side * (2.25 + (row % 2) * .12)
        box((x, y, .02), (1.52, .53, 1.12),
            ("stone_warm", "stone", "stone_light", "basalt")[(row + (side > 0)) % 4])
    box((side * 2.28, 3.73, .02), (1.78, .18, 1.32), "stone_light")

# Upper spandrel and cornice stones.
for row in range(2):
    y = 3.24 + row * .52
    for col in range(9):
        x = -2.72 + col * .68 + (row % 2) * .18
        box((x, y, .02), (.64, .47, 1.14),
            ("stone", "stone_warm", "stone_light")[(row + col) % 3])
box((0, 4.23, .02), (6.2, .2, 1.42), "basalt")
box((0, 4.36, .02), (5.95, .09, 1.32), "stone_light")

# Inner arch ring: individual wedge stones with visible joint gaps.
for index in range(13):
    start = index * math.pi / 13 + .009
    end = (index + 1) * math.pi / 13 - .009
    arch_block(start, end, material=("stone_light", "stone", "stone_warm")[index % 3])
# Outer archivolt course.
for index in range(13):
    start = index * math.pi / 13 + .012
    end = (index + 1) * math.pi / 13 - .012
    arch_block(start, end, outer=1.92, inner=1.78, center_y=1.16,
               depth=1.1, material="basalt")
# Keystone, imposts and moulded springing blocks.
box((0, 2.98, -.02), (.42, .46, 1.2), "stone_light")
for side in (-1, 1):
    box((side * 1.43, 2.31, -.02), (.82, .2, 1.35), "stone_light")
    box((side * 1.43, 2.43, -.02), (.68, .08, 1.2), "basalt")

# Double-leaf timber doors, iron straps and brass bosses.
for side in (-1, 1):
    cx = side * .55
    box((cx, 1.16, .48), (1.08, 2.26, .13), "timber")
    for plank in range(6):
        x = cx - .45 + plank * .18
        box((x, 1.16, .405), (.155, 2.12, .045),
            "wood" if plank % 2 else "wood_light")
    for y in (.42, 1.16, 1.9):
        box((cx, y, .365), (1.02, .11, .075), "timber")
        box((cx, y + .045, .32), (.96, .025, .025), "iron")
    for y in (.52, 1.16, 1.8):
        cylinder_y((cx + side * .31, y, .29), .045, .035, "brass", 10)
    # Vertical hinge straps and square hinge plates.
    for y in (.65, 1.66):
        box((cx - side * .42, y, .31), (.12, .42, .06), "iron")
        cylinder_y((cx - side * .42, y, .265), .035, .04, "brass", 8)

# Threshold, outer sill and weathered stone nosing.
box((0, .055, -.64), (2.75, .11, .55), "stone_light")
box((0, .015, -.42), (3.1, .07, .26), "basalt")

# Lotus relief pair, placed on the outer face of the side piers.
lotus_relief(-2.27, 1.48, -.59, .42)
lotus_relief(2.27, 1.48, -.59, .42)

# Top parapet and merlons give the gateway a fortification silhouette.
for index in range(9):
    x = -2.72 + index * .68
    box((x, 4.58, .02), (.42, .36, .72), "basalt")
    box((x, 4.77, -.02), (.48, .06, .78), "stone_light")
# Small brass bosses and stone pegs along the lintel band.
for x in (-2.55, -1.7, -.85, 0, .85, 1.7, 2.55):
    cylinder_y((x, 4.08, -.62), .035, .035, "brass", 8)

# Merge by material for predictable draw calls and compact GLB output.
scene = trimesh.Scene()
for material, meshes in groups.items():
    merged = trimesh.util.concatenate(meshes)
    scene.add_geometry(merged, geom_name="RaigadGateway_" + material,
                       node_name="RaigadGateway_" + material)
OUT.parent.mkdir(parents=True, exist_ok=True)
data = scene.export(file_type="glb")
OUT.write_bytes(data)
faces = sum(len(mesh.faces) for meshes in groups.values() for mesh in meshes)
print(f"Built {OUT}: {len(data)} bytes, {faces} triangles, {len(groups)} material batches")
