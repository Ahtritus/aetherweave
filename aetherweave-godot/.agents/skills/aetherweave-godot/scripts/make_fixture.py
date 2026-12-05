"""Generate a disposable rigged GLB for the Blender-to-Godot tooling smoke."""
import argparse
from pathlib import Path
import sys

import bpy


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--seed", type=int, default=71)
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:])
    output = args.out.resolve()
    if output.suffix.lower() != ".glb" or output.exists() or not output.parent.is_dir():
        parser.error("--out must name a new GLB in an existing directory")

    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"
    scene.render.fps = 24
    scene.frame_end = 25

    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0.5))
    mesh = bpy.context.object
    mesh.name = "PipelineFixtureMesh"

    bpy.ops.object.armature_add(enter_editmode=True)
    armature = bpy.context.object
    armature.name = "PipelineFixtureRig"
    bpy.ops.object.mode_set(mode="OBJECT")
    bone = armature.pose.bones[0]
    bone.name = "FixtureRoot"
    weights = mesh.vertex_groups.new(name=bone.name)
    weights.add(list(range(len(mesh.data.vertices))), 1.0, "REPLACE")
    modifier = mesh.modifiers.new("FixtureSkin", "ARMATURE")
    modifier.object = armature
    mesh.parent = armature

    bone.rotation_mode = "XYZ"
    travel = 0.2 + (args.seed % 17) / 100.0
    for frame, angle in ((1, 0.0), (13, travel), (25, 0.0)):
        bone.rotation_euler.y = angle
        bone.keyframe_insert(data_path="rotation_euler", frame=frame)
    armature.animation_data.action.name = "FixtureSway"
    scene.frame_set(1)
    result = bpy.ops.export_scene.gltf(filepath=str(output), export_format="GLB")
    if result != {"FINISHED"} or not output.is_file() or not output.stat().st_size:
        raise RuntimeError("GLB export did not produce a file")
    print(f"BLENDER_FIXTURE_OK seed={args.seed} bytes={output.stat().st_size}")


if __name__ == "__main__":
    main()
