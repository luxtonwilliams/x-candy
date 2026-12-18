X CANDY V2.8.1 — BIGGER ARMORY

INSTALL OVER V2.8
Extract the ZIP, upload every file at the root of the existing x-candy repo:
https://github.com/luxtonwilliams/x-candy/upload/main
Keep the existing V2.8 GLB, viewer, sound assets, and all other files.
Commit, let GitHub Pages deploy, then refresh:
https://luxtonwilliams.github.io/x-candy/
The lobby should display V2.8.1 Alpha.

CHANGES
- Imported player-scale Armory model increased from scale .75 to 1.05:
  40% wider, deeper and taller, approximately 96% more footprint area.
- The character size is unchanged. Wider display spacing opens the aisles.
- Relocated slightly inside an extended Sugar City plot to retain existing
  shops, front avenue access, room around the exterior and flat ground.
- Updated all collision proxies, model transform, low-detail fallback,
  Armory Tour spawn, city and island maps, and local path boundaries.
- The separate 360-degree preview still uses the same existing GLB.
- All V2.8 gameplay, assets and audio remain in place.

VALIDATION
Actual GLB imported with matching scale and coordinates in Babylon NullEngine.
Player movement simulation passed the entrance, left/right gallery, back
gallery, and exterior paths. Approximate collision-free interior floor area
increased from 38.0 to 94.7 square game units (grid sample, not exact mesh).
Existing shops clear; older training movement unchanged by city-only bounds.
Full visual WebGL playtest and camera clipping verification still pending.
