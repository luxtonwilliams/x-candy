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
