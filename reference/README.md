# Field Notes — reference implementation

Requires a modern Chromium, Firefox or Safari browser (ES modules, Fetch, ResizeObserver, Web Animations API) and Python 3.10+ to serve local files. No JavaScript packages, network access, account, API key or build step is needed for the app.

From the task root:
```sh
python3 -m http.server 8765 --directory reference
```
Open http://localhost:8765/ in a browser. Do not open the file protocol directly because the JSON is fetched locally. Open/close, arrows, three route numbers, slider, Reduce motion, Reset. Left/right keyboard changes route except when a control needs the arrows; Escape closes the album. Mobile uses a separate fixed layout scaled to the available width.

Tests: `node --test tests/motion.test.mjs` (Node 18+; pure geometry/state). Broader browser test instructions in tests/README.md.
