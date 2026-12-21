X CANDY V3.1.1 ALPHA | ARCHITECTURE & PERFORMANCE
Based on the verified V3.1 update. Compatible with the existing V3.0.2/V3.1 repository.
Do not delete any previous GLB assets, CSS, images, or other game dependencies.

INSTALL
1. Extract this ZIP. Open the extracted folder.
2. Upload all contained files into the ROOT of the existing x-candy GitHub repository.
   index.html is replaced; candy-v310.js and chest-art-v310.js are unchanged
   copies from V3.1. The other eight JS files are new.
3. Commit, wait for GitHub Pages to publish, and refresh the game.
   Verify the title / header / lobby footer say V3.1.1 Alpha.

CHANGES
- 25 island buildings have new world-scale plaster, shingle, stone and wood
  textures, beveled decorative details, recessed window frames and richer
  furnishing. Cottages have varied pitched roofs and continuous gables.
- Shop canopies and signage match each region. City shops receive textured
  surfaces, layered decorative trim, and warm ceiling fixtures.
- 8 townhouses have real upstairs balconies with open doors, seamless thresholds
  and collidable guardrails. Walk downstairs normally.
- Existing three city shops have complete low-rise exterior roof staircases.
- 78 chests, including 60 indoors and 8 upstairs, remain available.
  Chest lid animation, item logic and map marker behavior are unchanged.
- Nearby collision boxes are indexed by their actual extents and cached.
  Movement and camera checks skip irrelevant geometry; stairs smoothly descend.
- Auto graphics reduces expensive far detail sooner when FPS falls. Eco and
  Performance render simplified distant silhouettes at closer ranges, and
  the island overview preserves island-wide silhouettes.

VALIDATION
- JS syntax and HTML script references checked.
- 25/25 entrances, 25/25 tested front window walls, 8/8 indoor climbs,
  8/8 descents, 8/8 balcony access routes/guardrails, 3/3 city roof stairs.
- Existing chest E interaction, 0.65s hinged opening, one reward and reset pass.
- 78 chest positions still validated in all 10 districts.
- Spatial cache and automatic graphics presets tested.
- Real Babylon.js NullEngine created and merged the new house meshes;
  simplified island mesh test completed in Balanced, Eco and overview modes.
  This uses no physical GPU; the full live browser visual/FPS test is still
  needed on your Chromebook.

PLAYTEST
- Inspect cottage roofs, facade textures and shops.
- Walk upstairs, out onto a balcony, back inside, and downstairs.
- Walk into windows, walls, furniture and balcony rails.
- Walk up a city shop's outdoor roof staircase.
- Check the chest animation and lobby/locker.
- Check FPS on Auto graphics, especially in Sugar City and the Coliseum.
