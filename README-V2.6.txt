X Candy V2.6.0 Alpha — Sugarwing Arrival Update
INSTALL: Extract the ZIP and upload all of the extracted files to the existing repository root:
https://github.com/luxtonwilliams/x-candy/upload/main
Keep all files from the existing game. Replace index.html and sugar-fx.js if prompted. Wait for GitHub Pages deployment, then hard refresh and confirm V2.6.0 in the lobby.
Play: https://luxtonwilliams.github.io/x-candy/

CANDY ROYALE ARRIVAL:
* Space leaves the travelling Sugar Platform. The character enters an original animated virtual freefall; WASD steers.
* Press Space or G to deploy the Sugarwing early. Below 19 in-game units above the current terrain/roof, it deploys automatically. Once opened, it remains open until touchdown. An early press during the first 0.65 seconds queues the opening.
* The character continues from the supplied V4.3 Freefall Enter and Freefall Loop into Freefall To Glider, Glide Loop, and Glider Land. The Sugarwing scales into view using the supplied animation's timing.
* The 19 CPU runners select their own landing spots across staggered platform exits, steer individually, and share the player movement/descent rules. Their Citrus models use the same source joint animation curves; their rigid body rig has fewer independently moving joints than the player.
* Both the player and CPUs use the same in-game descent speed and steering speed. The match waits for all arrivals as before. The platform is higher to make space for the new freefall.
* Lobby > movement animation preview > Freefall → Sugarwing → Land (test) > Preview animation.
* Includes the V2.5.2 motion controller and status/preview upgrades.

VALIDATION:
* 30 seeded routes, 19 CPU arrivals each (570), on actual island terrain heights with no building colliders. All landed and went through freefall then glide. Mean target error ~1.08 in-game units. Actual scene buildings and visual landing fidelity may differ.
* Player manual deployment, queued early deployment, automatic deployment, lock until landing, and reset/state transitions passed.
* Actual Babylon.js NullEngine loaded the updated player GLB and Citrus CPU art. The shared animation sequence, pose changes, wing scale timeline, and lobby preview passed. JavaScript syntax and all new script references checked.
* No full WebGL/Chromebook visual test was possible here; final presentation and FPS should be checked on the live game.
