X CANDY V3.1 ALPHA — ENVIRONMENT UPDATE
Based on the current V3.0.2 Lobby update.

INSTALL (GitHub browser upload)
1. Extract this ZIP.
2. Upload the eight code files into the ROOT of the existing x-candy repository.
   Replace index.html; the seven versioned JS files are new.
   Do not delete prior model assets, stylesheets, or JavaScript dependencies.
3. Commit the changes and wait for GitHub Pages to finish.
4. Open the game and reload; the header and lobby footer should display V3.1.

CHANGES
- Original raspberry/vanilla candy chests have an actual stationary hollow base,
  curved lid, hinges, clasp, and eased 0.65-second opening.
- 78 island chest locations, 60 indoors; 8 upstairs. No map markers added.
- 25 redesigned island buildings: 10 cottages, 7 storefronts, 8 two-story
  townhouses. The city shops also have real framed window openings.
- Furnished interiors, visible windows, pitched roofs, stepped foundations,
  properly supported floors, and usable interior stairs.
- Ten chests inside existing city shops, Lab, and the Armory gallery.
- Detailed building models switch to simpler distant silhouettes. Chests load
  near the player, batch their mesh parts, and unload at long distances.
- Lobby, locker, models, Coliseum, Lab, streetlights and prior island systems retained.

TESTS
Node syntax checked all new scripts. Mock scene + deterministic collision
simulation checked all 25 building entrances, all 8 indoor staircases,
78 unobstructed chest placements in all 10 island districts, and the E-key
chest animation, reward-once behavior and reset. A real in-browser gameplay
and FPS check is still needed on your Chromebook.

RECOMMENDED PLAYTEST
- Check the V3.1 version in the lobby.
- Open a chest with E and watch the lid pivot smoothly.
- Explore Gummy Mart, Fizz Cafe and Choco Bakery, plus townhouses around the island.
- Walk upstairs (no jumping needed), collect a chest, walk back down.
- Confirm buildings/windows look right, collisions remain solid and FPS stays smooth.
- Confirm map still omits chest markers.
