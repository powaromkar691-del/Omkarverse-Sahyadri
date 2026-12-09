#!/usr/bin/env python3
"""Build the offline-authored, low-draw-call Wada courtyard shell GLB.

The mesh is a contemporary regional interpretation, not a measured historic
reconstruction. Run with: python -m pip install trimesh numpy && python scripts/build-wada-glb.py
"""
from collections import defaultdict
from pathlib import Path
import math
import numpy as np
import trimesh

OUT = Path("public/models/culture/wada-architectural-shell.glb")
COLORS = {
    "basalt": (91,83,69,255), "stone": (123,108,86,255),
    "plaster": (185,166,133,255), "timber": (83,57,39,255),
    "wood": (112,77,49,255), "wood_light": (157,119,76,255),
    "tile": (126,62,43,255), "tile_light": (151,79,52,255),
    "brass": (185,145,78,255), "shadow": (39,49,42,255)
}
groups = defaultdict(list)

def add(mesh, material):
    mesh.visual.face_colors = np.tile(np.array(COLORS[material], dtype=np.uint8), (len(mesh.faces), 1))
    groups[material].append(mesh)

def ry(angle):
    return trimesh.transformations.rotation_matrix(angle, [0,1,0])

def point(local, angle, origin):
    v = ry(angle) @ np.array([*local, 1.0])
    return (v[:3] + np.array(origin)).tolist()

def box(pos, size, material, rotation=None):
    mesh = trimesh.creation.box(extents=size)
    if rotation is not None:
        mesh.apply_transform(rotation)
    mesh.apply_translation(pos)
    add(mesh, material)

def cylinder(pos, radius, height, material, sections=10, axis="y"):
    mesh = trimesh.creation.cylinder(radius=radius, height=height, sections=sections)
    if axis == "x":
        mesh.apply_transform(trimesh.transformations.rotation_matrix(math.pi/2, [0,1,0]))
    mesh.apply_translation(pos)
    add(mesh, material)

def wing(origin, angle, entry=False):
    # Lime-plastered wall, with a deliberately open central passage at the front.
    if entry:
        for x in (-2.6375, 2.6375):
            box(point((x,.88,-.48),angle,origin),(2.875,1.72,.34),"plaster",ry(angle))
        for side in (-1,1):
            box(point((side*1.2,.9,-.48),angle,origin),(.28,1.8,.48),"stone",ry(angle))
            box(point((side*1.2,1.84,-.48),angle,origin),(.42,.16,.58),"stone",ry(angle))
        box(point((0,1.82,-.48),angle,origin),(2.7,.18,.42),"timber",ry(angle))
    else:
        box(point((0,.88,-.48),angle,origin),(8.15,1.72,.34),"plaster",ry(angle))
        # Recessed shuttered windows with dressed sills.
        for wx in (-2.35,2.35):
            box(point((wx,1.12,-.665),angle,origin),(1.02,.82,.045),"shadow",ry(angle))
            for sx in (-.52,.52):
                box(point((wx+sx,1.12,-.61),angle,origin),(.09,.94,.12),"wood",ry(angle))
            for sy in (-.45,.45):
                box(point((wx,1.12+sy,-.605),angle,origin),(1.12,.09,.14),"wood_light",ry(angle))
            for sx in (-.235,.235):
                box(point((wx+sx,1.12,-.56),angle,origin),(.39,.7,.065),"wood",ry(angle))
                for sy in (-.22,-.07,.08,.23):
                    box(point((wx+sx,1.12+sy,-.52),angle,origin),(.33,.035,.025),"wood_light",ry(angle))
            box(point((wx,.58,-.59),angle,origin),(1.28,.13,.24),"stone",ry(angle))
            for sx in (-.36,.36):
                cylinder(point((wx+sx,1.71,-.475),angle,origin),.035,.025,"brass",8)
        # Double-leaf timber door with rails and metal bosses.
        box(point((0,.77,-.53),angle,origin),(1.42,1.56,.075),"timber",ry(angle))
        for dx in (-.34,.34):
            box(point((dx,.77,-.475),angle,origin),(.62,1.42,.045),"wood",ry(angle))
            for sy in (-.47,0,.47):
                box(point((dx,.77+sy,-.445),angle,origin),(.5,.035,.025),"wood_light",ry(angle))
            box(point((dx,.77,-.44),angle,origin),(.025,1.28,.025),"timber",ry(angle))
            cylinder(point((dx+(.22 if dx<0 else -.22),.75,-.405),angle,origin),.045,.035,"brass",8)
        box(point((0,1.6,-.515),angle,origin),(1.62,.16,.2),"wood_light",ry(angle))
    # Raised veranda deck and a repeated structural timber frame.
    box(point((0,.16,-.45),angle,origin),(8.55,.32,3.05),"basalt",ry(angle))
    for i in range(7):
        x=-3.6+i*1.2
        for y,size,mat in [
            (.56,(.42,.5,.42),"stone"),(.83,(.29,.08,.29),"stone"),
            (1.55,(.19,2.65,.2),"timber"),(2.84,(.34,.14,.34),"wood_light"),
            (2.73,(.27,.07,.27),"brass"),(2.92,(.25,.035,.25),"timber")]:
            box(point((x,y,.52),angle,origin),size,mat,ry(angle))
        for sign in (-1,1):
            rot = trimesh.transformations.rotation_matrix(sign*.48,[0,0,1]) @ ry(angle)
            box(point((x+sign*.11,2.26,.54),angle,origin),(.42,.13,.16),"wood",rot)
        cylinder(point((x,2.325,.64),angle,origin),.055,.018,"brass",8)
    # Sloped roof planes, tie beams, fascia and exposed rafter ends.
    for z, tilt in ((-.28,.34),(-1.65,-.34)):
        rot=trimesh.transformations.rotation_matrix(tilt,[1,0,0]) @ ry(angle)
        box(point((0,2.94,z),angle,origin),(8.8,.2,1.95),"timber",rot)
    box(point((0,2.62,.56),angle,origin),(8.95,.18,.24),"timber",ry(angle))
    box(point((0,2.52,.78),angle,origin),(8.92,.12,.16),"wood",ry(angle))
    for i in range(17):
        x=-4.05+i*.506
        for z,tilt in ((-.28,.34),(-1.65,-.34)):
            rot=trimesh.transformations.rotation_matrix(tilt,[1,0,0]) @ ry(angle)
            box(point((x,3.055,z),angle,origin),(.43,.035,1.72),"tile_light" if i%3==0 else "tile",rot)
        box(point((x,2.645,.81),angle,origin),(.12,.16,.48),"wood",ry(angle))
        cylinder(point((x,3.235,-.97),angle,origin),.145,.53,"tile_light" if i%3==0 else "tile",10,"x")
    for side in (-1,1):
        box(point((side*4.43,2.99,-.96),angle,origin),(.14,.2,2.05),"timber",ry(angle))
        box(point((side*4.28,2.45,.9),angle,origin),(.62,.075,.22),"tile",ry(angle))
        box(point((side*4.55,2.36,.9),angle,origin),(.12,.22,.16),"tile_light",ry(angle))
    box(point((0,.13,.97),angle,origin),(8.65,.16,.12),"stone",ry(angle))

# One complete four-wing courtyard shell; the entry opening is kept clear.
wing((0,0,4.45),0,True)
wing((0,0,-4.45),math.pi)
wing((-4.45,0,0),-math.pi/2)
wing((4.45,0,0),math.pi/2)
# Corner tie members and brass pegs connect the veranda wings.
for sx in (-1,1):
    for sz in (-1,1):
        x,z=sx*3.98,sz*3.98
        box((x-sx*.42,2.57,z),(1.02,.16,.2),"wood")
        box((x,2.57,z-sz*.42),(.2,.16,1.02),"wood")
        box((x-sx*.08,2.665,z-sz*.08),(.34,.045,.34),"wood_light")
        for off in (-1,1):
            cylinder((x-sx*(.22+off*.075),2.694,z-sz*(.22-off*.075)),.027,.018,"brass",8)

# Merge repeated geometry by material: ten draw-call groups, no external textures.
scene=trimesh.Scene()
for material, meshes in groups.items():
    merged=trimesh.util.concatenate(meshes)
    scene.add_geometry(merged, geom_name="Wada_"+material, node_name="Wada_"+material)
OUT.parent.mkdir(parents=True, exist_ok=True)
data=scene.export(file_type="glb")
OUT.write_bytes(data)
faces=sum(len(mesh.faces) for meshes in groups.values() for mesh in meshes)
print(f"Built {OUT}: {len(data)} bytes, {faces} triangles, {len(groups)} material batches")
