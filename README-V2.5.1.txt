X Candy V2.5.1 — Visual animation layering hotfix
Requires V2.5 and its existing V2.4 GLB. Upload index.html and x-racer.js to the existing repository root. No other files are replaced. Refresh after Pages deployment. The new version label is V2.5.1 Alpha.
Separates the existing six arm animation tracks from idle/walk/run/sprint body tracks for the existing stylized candy gesture. Locomotion continues, and the existing accessory joint stays attached. Does not modify gameplay, physics, targeting, or match rules.
Tested JavaScript syntax and simulated animation groups using the original GLB channel names. Real WebGL/Babylon rendering and visual alignment have not been tested. If the required tracks fail to load, the prior visual behavior remains as a fallback.
