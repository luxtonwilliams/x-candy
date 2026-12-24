X CANDY V3.2 ALPHA | ACHIEVEMENTS + BATTLE PASS
Requires the working V3.1.2 (or V3.1.1) installation.
No new 3D models, multiplayer, paid track, purchases, or randomized pass rewards.

INSTALL
1. Extract the ZIP.
2. Upload all 9 game files (including index.html) to the root of the existing
   x-candy repository. Replace index.html; keep all other old files and assets.
3. Commit, wait for GitHub Pages, then refresh the game.
   The title and lobby should show V3.2 Alpha.

ACHIEVEMENTS
30 achievements in Discover, Movement, Collect, Training and Locker.
Achievement progress is saved with the existing career record, and each
achievement awards XP once. Open the Achievements tab to see progress.
Distance counts grounded movement outside contests; distinct candy pickups
and chest locations count from free exploration. Dropping and collecting
the same candy or reopening the same chest does not create distinct progress.
Training finishes, expedition completions, Crystal Rush completions and
outfit ownership contribute to achievements. Existing saved career
milestones count automatically; location and chest history starts in V3.2.

CHAPTER 1 BATTLE PASS
20 permanent, free tiers: each 250 cumulative career XP. No timers or
payments. Existing XP counts. Claim unlocked rewards once: earned Candy
Coins, existing locker outfits, and equippable profile titles. An outfit
already owned grants 125 coins instead. Rewards persist in career storage.
Use the title dropdown, then visit Locker to equip an unlocked outfit.
Existing saves and training personal records are retained, not reset.
If browser storage is blocked or cleared, permanent saving is unavailable.

VALIDATION
- Syntax checks on all JavaScript files.
- Node tests: previous career migration, all 30 achievement definitions,
  20 tier claims, XP once, duplicate chest prevention, existing outfit
  fallback, title equip, and saved progress reload.
- DOM harness: achievement lists, filters, unlock notification, reward
  claims, disabled claimed button, and storage persistence.
- Full live browser and GPU playtest not run in this environment.
  Test movement, chests, training finish, menus and FPS in your actual game.
- Nintendo Switch Pro Controller support is not included yet.
