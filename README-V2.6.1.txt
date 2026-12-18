X Candy V2.6.1 — Independent Landing and Character Pose Hotfix
Requires V2.6.0. Upload the three game files in this ZIP into the repository root:
https://github.com/luxtonwilliams/x-candy/upload/main
Replace index.html when prompted; retain all prior game files. After deployment hard refresh and confirm V2.6.1.

Changes:
- The player's ground-ready state is independent of the final CPU arriving. Once the player has touched down, the normal HUD/reticle and existing candy action no longer wait for all CPU arrivals.
- Each CPU begins its ordinary ground movement after its landing animation, even while other competitors are still airborne. The match clock begins at the player's landing; arrivals still continue independently.
- Right-arm-only cosmetic pose holds the fantasy candy prop at the robot's right side; the left arm retains the ordinary walking/sprinting animation.
- Existing candy action cooldown, reach, effect values, scoring, and inventory remain unchanged. These parameters are intentionally not redesigned in this hotfix.

Tests: 30 simulated routes with 570 CPU landings on actual island terrain heights (no building collision boxes) all passed; all 30 had early landed CPUs moving while arrival continued and player-ready state active before the final CPU arrived. Existing action availability and airborne CPU filtering passed. Real Babylon.js engine imported the exact V2.6 GLB and verified right/left hand and attachment positions and independent left-arm movement during standing/walking/sprinting. JavaScript syntax checks passed. The full live game and WebGL appearance on your Chromebook still require testing.
