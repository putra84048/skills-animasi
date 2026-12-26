BORIS 3D: OPTIONAL BLENDER CARTOON PACK

The Blender-rendered edition of the 3D cartoon shorts style: the engine scripts, character and prop builders, set
assets and a sample project. It runs inside Blender in background mode. You need: Blender 5.x, Python 3 with Pillow,
Node 18 or newer, ffmpeg, and the Boris 3D plugin or skill.

Setup in 3 steps
  1. Unzip this folder anywhere.
  2. Tell the skill where it is, once:
       node <skill folder>/tools/blender-engine.mjs setup <this folder>
  3. Type /boris-3d and ask for the Blender cartoon look, for example:
       /boris-3d make a 30 s cinematic 3D cartoon short in Blender about two friends and the last cookie

Check what was found
  node <skill folder>/tools/blender-engine.mjs where

Renders are much slower than the browser engines. Ask for one test frame first.
Everything runs locally. Third-party licences: THIRD-PARTY-NOTICES.txt.
