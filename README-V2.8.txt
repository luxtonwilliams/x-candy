X CANDY V2.8 — XCANDY ARMORY UPDATE

INSTALL
This combined patch includes V2.7 and V2.7.1 updates. Install over the
existing V2.6.1, V2.7 or V2.7.1 repository. Extract the ZIP and upload all
its contents (including the .glb and .wav files) to the repository root:
https://github.com/luxtonwilliams/x-candy/upload/main
Commit the changes. Keep all existing GLB assets and earlier files.
After GitHub Pages deploys, refresh:
https://luxtonwilliams.github.io/x-candy/
The lobby should display V2.8 Alpha.

VISIT THE ARMORY
- In the lobby, change mode to Armory Tour and press Play. You spawn in
  Sugar City facing the open doors, on the west side of the main avenue.
- WASD to enter and explore; move the mouse to look around. Follow the
  paths around the candy display furniture and the fusion station.
- The landmark is part of the regular Sugar City and Candy Island geometry,
  not a separate isolated level. It is marked on the maps.
- In the lobby's Island news panel, click 360° Armory preview to open the
  adapted standalone viewer. Use the Street, Interior, Fusion, Roof and
  other viewing controls. Both views share the same optimized GLB.
- The gallery is decorative. There is no new purchasing / fusion system.
  Doors retain their supplied open pose. Collision proxies are approximate.

ALL PREVIOUS FEATURES
Seven candy blasters, distinct virtual arcade casting rates and reach,
individual candy effects, 25% larger player models, seven original sounds,
individual mute and volume, master volume and mute, sound previews,
saved settings, lobby selection, arrival rules and CPU landing fixes.

ASSET EVALUATION
The supplied viewer's embedded binary was byte-for-byte identical to the
supplied GLB. The original GLB contains 13 nodes, 11 meshes and 73 materials,
with a separate interior, roof, branding, door hinges and displays.
The original model is 41,433,508 bytes with 1,568,648 triangles.
Game version: 10,511,324 bytes and 308,922 triangles. The vertex/triangle
reduction, simpler metallic/transmission materials and distance-based
visibility are intended to reduce loading and rendering cost. Some fine
visual detail may be reduced. The source files remain unchanged.
The viewer is reduced from 55.5 MB to about 277 KB plus the shared GLB.
The model is scaled to fit a vacant plot (75% of original geometry scale).
The entrance faces the main avenue. Existing shops remain in place.

VALIDATION
- Actual optimized GLB imported in Babylon NullEngine with 13 source nodes
  and all major building components. Tested model/world transform alignment.
- Simulated existing player physics from front street into the interior.
  Verified paths to both sides of the gallery, rear and around the exterior.
- Verified near/far visibility behavior and city exit visibility.
- Supplied viewer's GLB parser and model evaluation passed.
- Prior V2.7 and V2.7.1 code and WAVs carried forward unchanged.
- Full visual WebGL playtest, camera clipping review, audio playback and
  Chromebook performance/FPS still need to be checked in-game.
