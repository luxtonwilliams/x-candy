X Candy V2.2 — Animation Update

Install over V2.1: extract this ZIP, upload all eight files to the root of the existing x-candy GitHub repository, and commit. Do not delete other game files. Refresh after GitHub Pages deploys (Ctrl+Shift+R).

Player: three retargeted non-combat animation clips from the provided Citrus pack are appended to a copy of the existing X-Racer GLB. The original geometry, skin and seven animation clips are unchanged. The original x-racer-body.glb remains on your site.
CPU: the deployment, glide and landing curves drive the existing Citrus model's articulated limbs. Player and CPU glider visuals follow the same deployment/landing timing. Physics, inventory, combat behavior and progression are unchanged.
Lobby: Celebrate plays the existing Victory clip; existing preview attachment remains on the original joint.
Scope: three glide clips are integrated; Candy_Energy_Burst, Elimination_Sugar_Pop and Idle_Reset from the new pack are not integrated. Original idle and movement clips remain.
Testing: JavaScript syntax checks, GLB structure and quaternion checks, and 310 matching animation-controller frames passed. Actual Babylon.js rendering, model hand alignment and FPS require browser playtesting.
