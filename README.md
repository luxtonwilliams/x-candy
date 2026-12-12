# X Candy — V0.2 Character & World

A single-player, third-person movement prototype. Original procedural candy art, Babylon.js rendering, V0.1 movement and collision logic, articulated Sugar Runner character, refreshed candy scenery and a smoother third-person camera. No accounts or multiplayer.

## Run
Open `index.html` in a WebGL-capable desktop browser, with internet access to load Babylon.js from its CDN. Or publish the five game files and README at the root of a GitHub Pages repository. This is offline-first in the gameplay sense; the external engine script means the initial page load needs internet. A fully disconnected build will need a locally bundled engine.

## Controls
WASD move, Shift sprint, Space jump, arrow keys orbit camera, click canvas for mouse look, Esc releases pointer lock, R restarts. Low graphics by default, High enables shadows and higher render resolution.

## Files
- index.html: interface / entry point
- style.css: HUD and menus
- movement.js: independent movement and collision logic
- world.js: procedural scene and articulated character
- main.js: rendering, camera, input and game loop

## Scope
Small 60 × 60 unit test field, not the approved 1 km² island. The character is original procedural artwork; animation and graphics remain work in progress. Mantling, swimming, wall running, gummy bouncing, grinding and gliding are future milestones. No combat or online systems in V0.2. Camera and performance need browser/device verification.
