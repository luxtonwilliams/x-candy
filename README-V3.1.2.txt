X CANDY V3.1.2 ALPHA | CHARACTER CAMERA
Requires your working V3.1.1 installation. No buildings, assets, animations,
inventory, movement rules, lobby, locker, or match logic have been replaced.

INSTALL
1. Extract the ZIP.
2. Upload the 3 code files (index.html, camera-v312.js, main-v312.js) to the
   root of the existing x-candy repository. Replace index.html. Keep all
   previously uploaded files and assets.
3. Commit and wait for GitHub Pages. Refresh. The title and lobby say V3.1.2.

CAMERA CHANGE
- Default ground-level third-person camera is screen-height driven.
- At default pitch, the actual X-Racer mesh helmet begins at about 47% of
  screen height, while the lower heels and soles extend below the screen.
  A high-stepping foot rises into the frame. Exact cropping varies with
  animation and look angle.
- Horizontal tracking follows player motion with a smooth orbit and softened
  vertical movement. Close walls temporarily widen the view.
- Preserve the existing equipped-item shoulder offset and controls, and the
  wider swimming, Sugarwing, freefall, platform, spectator and overview views.
- The lobby still uses its own viewport and framing.

VALIDATION
- Check with the original animated X-Racer GLB in Babylon.js NullEngine:
  idle upper silhouette at 46.9% of vertical screen; lower mesh extends to
  105.6%. Walk phases include lifted foot nodes inside the viewport.
- Projection checks confirm default nominal height and heel crop at 1366x768,
  different yaw and pitch angles, wide-view modes, and wall FOV compensation.
- Existing game code is unchanged apart from visual camera integration;
  the user confirmed V3.1.1 was working.
- Full live GPU/Chromebook playtest remains necessary.
