X CANDY V2.9.1 — CHOCO FACTORY: SUGAR CITY

Install over V2.8.1 or V2.9. Extract and upload all game files to the
root of the existing x-candy repository:
https://github.com/luxtonwilliams/x-candy/upload/main
Replace index.html and retain all existing models, sounds and other files.
Commit, let GitHub Pages deploy, and refresh:
https://luxtonwilliams.github.io/x-candy/
The lobby should say V2.9.1 Alpha.

Changes:
- Choco Factory now stands in Sugar City, across the central avenue from
  the Armory, behind Fizz Cafe. The old Chocolate Cliffs site is restored.
- The factory is unchanged in size (1.5x original GLB scale), with all three
  doors, two rooms, conveyor decorations and collision proxies.
- Expanded city ground, road, walking boundaries and both maps.
- Factory Tour now spawns in Sugar City, not Chocolate Cliffs.
- Available in Sugar City free explore and the full island.
- The existing Armory and all four shops remain in place.

Validation: Actual GLB loaded in Babylon NullEngine. City/Island construction,
single factory instance and mode visibility, collision routes from the avenue
into both rooms and around the factory, and no collision overlap with any
existing city structures all passed. Full visual browser playtest remains pending.
