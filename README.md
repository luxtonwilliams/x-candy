# X Candy — V0.3 Training Grounds

Single-player, browser-based third-person candy world. Existing V0.2.1 art, player movement, collision geometry, camera and quality settings are retained. V0.3 adds free exploration, a timed obstacle course, a three-platform jumping challenge, an ordered movement course, eight collectible crystals and personal best times. All four challenges track active gameplay time (frame gaps are capped at 0.25 seconds). Records are local to the browser and saved using localStorage where available.

## Run
Serve all files from the repository root with GitHub Pages, or open index.html in a WebGL-capable browser with internet access for the Babylon.js CDN. No online accounts or multiplayer. PC and Chromebook first.

## Controls
WASD move, Shift sprint, Space jump, arrow keys orbit camera, click canvas for mouse look, Esc releases pointer lock, R restarts the current challenge. Training opens the paused mode menu; Resume returns to the current attempt. Start challenge resets the player and timer. Low / High graphics as before. For platform rings, land on top; walking against the side does not count. Crystals can be collected in any order.

## Files
- index.html, style.css: entry point and interface
- main.js: input, camera, rendering and integration
- training.js: challenges, markers and local best times
- world.js, movement.js: unchanged V0.2.1 scene and original physics

## Scope
60 × 60 test field; not full Candy Island. No new movement abilities yet. Browser rendering and Chromebook FPS require a live playtest.
