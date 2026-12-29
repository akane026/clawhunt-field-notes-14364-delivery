# Verification

From root, Node 18+:
```
node --test tests/motion.test.mjs
```
The 13 tests verify the runtime geometry, explicit independently recorded reference keyframes, sequence rules, and asset identity.

For actual visual and interaction verification on a machine with Chromium and Python 3.10+:
```
python -m pip install playwright==1.62.0
python -m playwright install --with-deps chromium
python tests/browser_test.py
```
The test creates a temporary local HTTP server, verifies computed transform matrices rather than just internal data attributes, checks 1024×900 and 390×844 viewport overflow, screenshots six independently evaluated keyframes and both complete pages, tests enabled forward/reverse movement separately from seek, rapid click cancellation, route labels, keyboard, reduced motion, reset and uncaught JS errors. `QA_OUT` overrides screenshot evidence directory. To use an already installed compatible Chromium binary set `CHROMIUM_EXECUTABLE` to its exact path. Inspect the screenshots separately. Relative positions in supplied reference board are logical stage pixels, not viewport-scaled physical pixels.

A passing pure model test is not browser validation. See evidence/STATUS.md for honest run record.
