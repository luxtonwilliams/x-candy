X CANDY V3.3 ALPHA | HTML5 PRO CONTROLLER
Includes V3.2 progression and the V3.1.2 camera. No multiplayer or 3D
asset changes. Standard gamepad controls for the PC/Chromebook web game.
This is NOT a native Nintendo Switch game.

INSTALL
Extract the ZIP, upload all 12 game files to the root of your existing
x-candy repository, replace index.html, and keep existing assets and
other modules. Commit and refresh the GitHub Pages website. The lobby
should display V3.3 Alpha. This is cumulative from a working V3.1.1+.

PLAY
Connect a Switch Pro Controller to your computer using its supported
Bluetooth or USB connection. Open X Candy in your browser, focus the
page, and press a controller button. Settings > Controller shows its
reported name, mapping, raw button indices and stick readings. Release
the buttons and center the sticks before beginning. If necessary,
click the game once for browser audio permission.

NINTENDO-STYLE STANDARD LAYOUT
Left stick: analog movement   Right stick: camera
B (bottom): jump/deploy       A (right): interact/collect
X (top): inventory            Y (left): hold glide
ZL or L-stick click: sprint   ZR: existing selected-item action (press)
L/R: previous/next slot, or previous/next lobby tab
Minus: map                    Plus: game menu (or Play from lobby)
D-pad down: hold grind        R-stick click: island overview when available
D-pad or left stick: navigate menus; A select, B back, + menu close.
Keyboard and mouse remain available. Gamepad input is released on
disconnect, blur or inactive browser. Change deadzone, camera sensitivity,
vertical inversion, face-button swap and unmapped right-stick axes under
Settings. Settings persist on this browser. Some controllers expose
nonstandard mappings; the browser determines compatibility.

VALIDATION
Synthetic gamepad tests passed for connection, input edge detection,
analog movement, deadzone, camera input, mapping settings, disconnect,
rearm, disabled mode, and persisted settings. Original keyboard movement
compared exactly against the previous movement engine. DOM harness passed
menu navigation, selection and focus checks, achievements and pass claims
and save reload. JavaScript syntax and HTML identifiers checked.
A physical Pro Controller and a live WebGL Chromebook playtest are not
available in this environment, so exact mapping, live GPU performance and
button hints must be verified by the player.

FUTURE
A native Switch release is a separate console port, not a web update.
