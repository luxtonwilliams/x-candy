# V1.0 Alpha — X-Racer visual release

Upload the six files in this patch over V0.9.9. All other files, including x-racer-body.glb, x-racer.js and x-candy-logo.webp, are required from the existing installation. The full player asset remains unchanged. The new alpha-art.js embeds simplified, vertex-colored pieces derived from the original X-Racer-360.glb, sharing mesh geometry across competitors. The original candy dispenser is represented by its original, simplified cosmetic geometry; all four candy powers share that appearance. No match rules, power behavior, controls, progression, save keys or world geometry are changed. Existing simple visuals are kept as a fallback. The reduced-detail competitors use simple limb animation rather than the full player skeleton. Test the actual render and frame rate on the target Chromebook before treating the Alpha as production-ready.

# X Candy — V0.6 Sugar City

Single-player, browser-based third-person candy world. Existing V0.2.1 art, player movement, collision geometry, camera and quality settings are retained. V0.3 adds free exploration, a timed obstacle course, a three-platform jumping challenge, an ordered movement course, eight collectible crystals and personal best times. All four challenges track active gameplay time (frame gaps are capped at 0.25 seconds). Records are local to the browser and saved using localStorage where available.

## Run
Serve all files from the repository root with GitHub Pages, or open index.html in a WebGL-capable browser with internet access for the Babylon.js CDN. No online accounts or multiplayer. PC and Chromebook first.

## Controls
WASD move, Shift sprint, Space jump, arrow keys orbit camera, click canvas for mouse look, Esc releases pointer lock, R restarts the current challenge. Training opens the paused mode menu; Resume returns to the current attempt. Start challenge resets the player and timer. Low / High graphics as before. For platform rings, land on top; walking against the side does not count. Crystals can be collected in any order.

## Files
- index.html, style.css: entry point and interface
- main.js: input, camera, rendering and integration
- training.js: challenges, markers and local best times
- world.js: unchanged V0.2.1 scene; movement.js: original physics with optional Free Explore speed multiplier

## Scope
60 × 60 test field; not full Candy Island. Timed challenges retain the original movement rules. Browser rendering and Chromebook FPS require a live playtest.

## V0.4 Candy Powers & Items
Enter Free Explore to access the item garden near the spawn and three candy chests around the field. E collects or opens nearby objects; 1–6 selects a slot; F uses the selected item; Q drops one item from the selected slot. The cyan practice station near spawn sets recovery meters to 50/100 so you can test recovery items; an active Bubble Gum aura blocks this practice change. Gummy Bites restore 25 health, Fizz Juice restores 25 shield, Chocolate Bar restores up to 50 each. Sugar Boost lasts six seconds, Bubble Gum eight seconds, Jelly Pad gives a single higher jump, and X Orb moves to a clear nearby ground position. Chests award one randomized item; restart refills the item garden and resets the temporary inventory. Items are intentionally disabled during timed challenges to keep existing records comparable. The six-slot interface is preliminary; the full inventory UI is planned for V0.5. No combat or real-world item analogues. V0.4 keeps the V0.2.1 world unchanged; only an optional speed multiplier is added to movement. Online assets still require the Babylon.js CDN.

## V0.5 Inventory & Interface
In Free Explore, Tab opens inventory, M opens the full schematic map, Esc or Close returns to play. Drag slots to swap or merge up to three identical items; the Move / swap button offers click-based organization. Q or Drop one places a recoverable item on clear ground (limited to 30 temporary drops). E collects it again. New original SVG icons and the seven rarity labels: Sugar-Dusted, Glazed, Crystalline, Enchanted, Royal, Sugarcharged, X-Class. Rarity colors are consistent across inventory and hotbar. Maps show terrain, paths, scenery and your position only — no collectible or chest markers. Maps and inventory are restricted to Free Explore to preserve timed challenge rules; movement and effect timers pause while either overlay is open. All original abilities, training records and graphics remain. Browser FPS and UI still require live testing.

## V0.6 Sugar City
From Free Explore, click Sugar City to visit a separate 60 × 60 prototype district. Four open-door candy shops, exterior rooftop steps, streets, sidewalks, a fountain and candy trees. Jump on the steps to reach roofs. The city uses the existing movement/collision system, candy powers, inventory and graphics settings; traveling resets temporary items, meters and player position, not saved records. Return to training or click Training to go back. Timed challenges remain in their original world. The map shows local geography and player only; tree markers are green in both districts, no loot markers. This is not yet the complete Candy Island. Live browser/FPS testing required.

## V0.6.1 — Sugar City makeover
Distinct storefronts, four roof heights, interior counters, cafe patio, plaza fountain, street furniture, textured paths and distant frosted peaks. Existing physics and training code are unchanged. New cabinet, table, lamp and bench collision volumes are included. The city is still a 60×60 district; training records, candy powers and six-slot inventory retain existing behavior. Static scenery batches by material and shadow status where supported. Actual FPS requires a device playtest.

## V0.7 — Candy Island (foundation)
- Enter Free Explore and choose **Candy Island**. The original Training Grounds and standalone Sugar City remain available.
- The terrain is 1,000 × 1,000 game units with an approximately ±490-unit player boundary. Eight named regions are connected by roads; Sugar City uses the V0.6.1 shop meshes. No region loading screen. The first island entry constructs its geometry and may briefly pause on slower computers.
- Terrain elevations, a shallow candy river with two raised crossing routes, four auto-bounce pads, 14 new island chests plus the original three, discovery notices and terrain/landmark-only maps. The full map zooms from 1× to 4× around the player's position. Loot and chests are not mapped.
- Chunks and scenery groups enable/disable based on distance. The distant districts are intentionally first-pass landmarks and kiosks, not fully detailed cities. Swimming, rail grinding, cave interiors and other advanced features remain future work.
- Existing inventory and candy powers function across the island; district travel/restart resets temporary items and chests. Training records retain the same storage key. Timed training stays separate from island exploration.
- Tested with Node movement simulations (including 2,000-frame baseline regression and terrain-only routes), original Sugar City collision tests, and a real Chromium DOM with a simulated Babylon engine. Actual Babylon 3D rendering and FPS need testing on a real device.

## V0.7.1 — Island Horizons
- Entire terrain and large scenery stay rendered; distant minor details are batched and culled. Island fog and camera distances are extended. Standalone city backdrop is disabled on the island.
- V or Island view toggles an actual 3D overhead view, not a map. Esc/V returns to the player.
- Rolling terrain and mountain ridges, additional forest trees and river highlights.
- Hold G while falling to glide; hold T near the Jelly Junction rail to grind. Swim automatically in deeper river/coastal water. These are first-pass arcade movement mechanics, island only.
- Training and original city stay separate; map and item files unchanged.

## V0.8 — Island Expedition & Lobby
Install over V0.7.1. The lobby offers Play, Career and Settings, with a live rotating Sugar Runner view. Select Island Expedition to visit all eight regions; enter within 30 units of each named region center to count the visit. Completing a run earns 250 XP and 75 Candy Coins. One level per 500 XP. Records and eight recent completion times are saved locally where storage is available. Free Explore and Training Grounds remain available as independent modes. Leaving the island, entering Training, or returning to the lobby cancels an unfinished expedition; Restart restarts the run. Map and aerial overlays pause the active expedition clock. No online accounts, multiplayer, cosmetic shop or paid currency yet. New decorative cabins are closed solid exteriors; existing Sugar City interiors remain unchanged. Loot and chests remain hidden from maps. Distance-based culling applies to extra forest clusters and small details. Actual WebGL rendering and performance require device testing.

## V0.8.1 — Compact Candy Island
Install over V0.8 by replacing the seven files in the update. The island terrain is 500 × 500 game units, with a ±245-unit movement boundary. The irregular shoreline follows the terrain height; the eight named locations, river crossings, pads and Jelly Junction rail have been relocated. Buildings and avatar remain at their original scale. Additional open cabins and rock grottos are above-ground structures with physical walls and roofs, not excavated terrain caves. V opens the closer aerial view; M opens the zoomable geography-only map. Training Grounds, Sugar City, inventory, currency, XP and career history are retained. The compact expedition has a separate best time from the old course, and prior history is labeled by course. Performance and 3D appearance require an actual browser playtest.

## V0.8.2 — Locker and unlockable skins
Install the six updated files over V0.8.1. Open Locker in the lobby to preview six original outfits on the animated character. Sugar Runner is free; Mint Dash costs 75, Peppermint 150, Cocoa Scout 225, Gummy Glow 300, and Sector X Explorer 450 earned Candy Coins. Unlock, then equip; previewing a skin does not equip it. No real money or random purchases. Cosmetics use the existing articulated character rig, so physics, collisions, animations and gameplay remain identical. The Gummy Glow outfit is a candy-inspired recolor, not a separate mesh. Ownership and equipped skin are stored alongside the existing career save, preserving XP, coins, history, original and compact expedition records; failed storage writes remain session-only. No map, world, movement, item or training files changed. Actual Babylon rendering and FPS need playtesting.


## V0.9 — Arcade competitions and island polish

Upload the seven files in the V0.9 update ZIP to the existing repository root, replacing the six old files and adding `contests.js`. Do not delete other game files. The Babylon.js CDN is still required to load the engine.

- Candy Royale: 20 candy competitors (one player, 19 CPU characters); four 30-second crystal collection rounds, with 12, 6, 3 and 1 advancing. Highest crystal score wins each round; ties favor the competitor who reached their score earlier, then a stable actor ID. Scores reset each round; total crystals are shown on the results screen. The winner earns 400 XP and 150 Candy Coins. Non-winning active players earn smaller rewards based on the round reached; no crystals means no reward.
- Crystal Rush: 60-second solo challenge; target 25 crystals. Score is saved as a personal best. Earn 5 XP and 2 Candy Coins per crystal, capped at 250 XP and 100 coins.
- The two competition modes take place in the Sky Stadium, a bounded candy platform above Sugar City. They use standard movement and a mode-specific map. Inventory, district travel, gliding and grinding are unavailable during timed stadium competitions so all players have the same rules. Existing island and Training Grounds gameplay remains available. No crystals or chest markers are shown on maps.
- Career uses the existing `xcandy.career.v1` save and adds wins, attempts and Crystal Rush best. The existing locker, earned coins, skins, XP and expedition history are retained. Abandoning/restarting a match before its results does not pay rewards.
- Swimming: alternating arm strokes, kicks and a treading pose; expanding water wake rings. Water has scrolling procedural ripple textures, transparency and specular highlights (not real-time scene reflections). Terrain adds small batched grass, sprinkles and pebbles; buildings and trees extend foundations into hillside terrain. The HUD is more compact.

Validation: Node syntax checks, ten seeded active and idle Royale simulations, Crystal Rush simulation, 2,000 baseline movement comparisons, career migration and locker logic, and a Chromium DOM integration run with a mocked Babylon.js renderer. Actual Babylon.js/WebGL rendering and device FPS remain unverified because the CDN was inaccessible in this environment. Playtest on the live site.


## V0.9.1 — Island Candy Royale
Candy Royale now uses the entire 500 × 500 island. Twenty competitors (one player, 19 AI) compete in a continuous offline magical endurance match. Space launches from a moving arrival platform (automatic after six seconds); automatic glider on first descent, G to glide thereafter. The purple Sugarstorm circle is visible on the world map and marked by lights in 3D. Collect shared shield sugars by walking over them, open randomized candy chests with E, use the existing six-slot inventory with Tab/1–6 and F to use powers. Health and shields drain in the storm; the final phase also drains energy inside the shrinking zone. If more than one competitor remains at the 205-second limit, remaining energy breaks the tie. Eliminated players spectate with N to cycle competitors. Results award XP and Candy Coins, using existing career save. Crystal Rush remains in Sky Stadium, other modes are unchanged. No combat, no loot markers, no online multiplayer.

Install all seven files in the update archive over V0.9: index.html, main.js, royale.js, candy.js, island-map.js, style.css, plus this README. Existing data keys unchanged.

## V0.9.2 — Candy magic
Candy Royale starts with a Gumball Blaster charge and Bubble Gum shield in the six-slot inventory. Open chests with E for random items including new Gumball, Chocolate, Frosting and Rainbow power charges. Select with 1–6 and press F on the ground near competitors to use. These are colorful magical pulses, not realistic firearms: they temporarily slow or pause candy characters without damaging their health. A Rainbow pulse also restores up to 30 shield. No nearby competitor or cooldown means the charge is retained. Magic tags show in the match HUD and results. Other modes retain their original loot pools and gameplay. Install index.html, main.js, candy.js, royale.js and README.md over V0.9.1.

## V0.9.3 — directed candy magic
- In Candy Royale select a candy blaster in slots 1–6. The shoulder camera and center reticle appear while grounded. Move the mouse to line up a magic tag; click (or F) to cast.
- Four colored candy toys use existing power charges. A cast uses one charge, even if no marker is selected. The effect is a temporary cartoon magic tag, not weapon damage or realistic gun simulation.
- Start with three Gumball charges and one Bubble Gum Shield. Other powers remain in chests. Non-Royale modes and local save formats are unchanged.

## V0.9.4 — Unlimited candy magic and AI tag competition
Reusable candy blasters display ∞ casts and stay in inventory until dropped or match reset. Successful magic tags reduce abstract shield and competition energy; zero energy removes a runner. Target and match HUD show energy, shield, tags and outs. Nearby AI runners participate in magical tags against other runners, with visible candy sparkles. The original island, other modes and career saves are unchanged.

## V0.9.5 — Candy tag feedback
Local-only floating blue shield and green health/energy numbers report actual reductions, including separate numbers when a tag crosses both meters. Numbers rise above the tagged runner and fade. A short colored HUD cue indicates the direction of an incoming magical tag that changes the player's meters; storm drain has no directional cue. Candy runners now carry visible toy wands with a brief arm gesture and glowing candy tip during an existing cast. AI decisions and tag balance are unchanged; other modes, saves and infinite casts are preserved. Install index.html, main.js, royale.js, candy.js and README.md over V0.9.4.

## V0.9.6 — Natural Horizons (visual-only update)
- Blended biome, riverbank, shore and road colors; smooth shared terrain normals and procedural ground grain.
- Muted animated water, shoreline glints, layered candy foliage and distant clouds.
- Warmer light and gentle distance haze. Island terrain heights, collision volumes, map, character, modes, and saved progression are unchanged.
- Upload index.html, main.js, island.js and README.md over the V0.9.5 files. No extra downloads or dependencies. Actual browser visuals and performance require playtesting.

## V0.9.7 — Natural Landscape & Logo
- Exact supplied transparent logo in lobby and gameplay header.
- 2.5-unit terrain grid, connected asymmetric mountain ridges and natural rock/snow slope shading; removed decorative cone mountains.
- Meandering variable-width river mesh, matched terrain channel, swimming detection, and bridge/map positions.
- Indexed static scenery collision lookups; reuse the cached map background between modes; pause rendering when the document is hidden; keep free-explore camera above terrain.
- Existing game modes and save files unchanged. Scenery is regenerated for the new landscape.

## V0.9.8 — Candy Bot
Install index.html, world.js, locker.js and README.md over V0.9.7. The original player character now has a procedural 3D robot design inspired by the supplied reference: pink helmet, curved visor, cyan eyes and ear rings, white armor, pink knee pads and boots. The six saved Locker skin IDs, costs and palette keys are unchanged. Joint offsets, shoe contact dimensions, training scenery and collisions are retained. This is a lightweight stylized recreation, not an imported exact 3D scan. Existing game modes, tools, island, save keys and rules are unchanged. Actual WebGL appearance and FPS require playtesting.


## V0.9.9 — X-Racer character import

Based on the supplied X-Racer-360 GLB and V0.9.8. This is a cosmetic player model update, not a change to match rules, collisions or controls. The new body GLB omits the built-in display prop so that the existing game equipment is separate. Original body geometry, skeleton and seven clips are preserved; Idle, Walk, Run and Jump are connected to the character's visual states. Swimming and gliding use approximate poses because the provided model has no dedicated clips for them. Existing locker colors are mapped to the new materials; the existing save schema is unchanged. The original Candy Bot stays available if GLB loading fails. The Babylon glTF loader requires the same CDN access as the game engine.

Install the five files at the repository root. Real browser rendering and Chromebook FPS must be verified on-device.


## V1.0.1 — Towns and candy art
- Sugar City uses natural ground grain, muted sandstone, softer facades, layered foliage and planted borders; all original shop and collision definitions are retained.
- Five town neighborhoods use 16 new enterable plots: Gummy Gardens (3), Jelly Junction (4), X Plaza (4), Caramel Harbor (3), Cocoa Crossing (2). Some procedural cabins are replaced by reserved town plots. The full map uses these town labels; expedition discovery and saved records keep the original eight region names.
- Original Gumball dispenser art, distinct Chocolate, Frosting and Rainbow props, plus three optional cosmetic appearances in Lobby > Settings. The imported right-hand transform is used to place the player prop, with legacy rig fallback. Existing magical visual effects have distinct abstract silhouettes. Match rules, inventory, movement and progression are unchanged.
- Tested with Node syntax checks and mocked geometry/model construction. Real Babylon rendering, visual attachment alignment and FPS require browser playtesting.


## V1.0.2 — Candy Collection Art
- Art-only update inspired by the supplied graphics sheet. Six revised fictional candy props feature distinct rounded silhouettes, colorful candy reservoirs, layered trim and glossy materials. The supplied Gumball model is untouched.
- Optional Jelly Burst, Star Pop and Crystal Swirl appearances keep the original settings IDs for compatibility. Existing hand attachment, character animations, game rules, inventory, towns and save data are unchanged.
- Upload alpha-art.js, index.html and README.md over V1.0.1. The updated script cache tag loads the new art. No additional dependencies. This does not add separate playable powers or realistic firearm models.
- Node syntax and mocked Babylon model construction tested; real visual alignment, appearance and FPS require browser playtesting.


## V1.0.3 — Turnaround-inspired candy art
- Existing Gumball model receives red and violet accents while keeping its original geometry. Chocolate, Soda/Frosting and optional Jelly Burst receive raised candy segments, drips, translucent reservoirs, fizz bubbles and X candy badges, inspired by the supplied turnaround GIFs. All remain stylized fantasy candy props, not exact replicas.
- Existing IDs, hand attachment, other appearances, gameplay, and saved progress are unchanged. Jelly Burst remains an optional cosmetic.
- Upload alpha-art.js, index.html and README.md over V1.0.2. No new dependencies.
- Node syntax and mocked geometry construction checked. Actual rendering, alignment and FPS require playtesting.
