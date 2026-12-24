X CANDY V3.3.1 | PRO CONTROLLER INPUT HOTFIX

The V3.3 controller adapter required all buttons and both sticks to
report neutral before accepting ANY controls. A raw axis at -1 (often
an unrelated trigger) or a constantly held button could block input.
V3.3.1 arms individual buttons and each stick independently, prioritizes
a detected Nintendo-style gamepad, and provides a device selector, raw
browser readings, and four-step stick calibration.

INSTALL
Extract the ZIP, upload all 12 game files (including index.html) to the
root of the existing x-candy repository, and keep all other assets.
Replace index.html, commit and refresh. Lobby should show V3.3.1 Alpha.

TEST
1. Connect the controller, open X Candy directly in a Chrome tab, click
   inside the page and press/release A or B. Open Settings > Controller.
2. Confirm Enable controller is checked and choose your actual controller
   under Controller device if multiple devices appear.
3. Raw buttons should show numbers when pressed; raw axes should change
   when a stick moves. If they do not change, the browser is not receiving
   input from the selected device. Try a data-capable USB cable instead
   of Bluetooth, then refresh and test. No permissions bypass required.
4. If raw axes change but mapped sticks do not, click Calibrate sticks.
   Center both sticks. Capture center, then follow the four prompts:
   left right, left up, right right, right up. Hold each briefly and let
   it return to center between steps. The calibration saves automatically.
   Use Reset calibration if necessary. Swap face layout if A/B or X/Y are
   reversed. Settings and V3.2 progression are saved on this browser.
5. Play Free Explore to test movement, look and interaction.

VERIFY
Synthetic tests: stuck raw axis no longer blocks buttons and left stick;
stuck button no longer blocks other buttons; device selection, calibration,
vertical look, saved settings, disconnect/focus release and API error
reporting passed. All JS syntax, HTML identifiers and version verified.
Physical Chromebook/Pro Controller and live GPU test remain unverified.
No graphics, assets, match mechanics, career, achievements or pass changes.
