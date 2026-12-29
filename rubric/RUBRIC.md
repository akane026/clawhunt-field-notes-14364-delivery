# Binary acceptance rubric
Each row is independently PASS or FAIL; do not substitute screenshots of the static reference for the working page. A technical pass requires actual runnable final code and evidence from a clean environment. The detailed thresholds are part of the fictional client's prompt.

|ID|Category|How to check|Pass condition|
|---|---|---|---|
| A1 | Completeness | Inspect MANIFEST.md and paths | All four required parts (brief, inputs, runnable reference, rubric) present; three SVG illustrations and motion data available locally. |
| A2 | Clean start | Extract into an empty directory; run `python3 -m http.server 8765 --directory reference`, open local web page | Page loads, stage ready, no JS exceptions, images available, no external requests. |
| V1 | Geometry | Inspect the actual card transform matrices at slider positions 0/40/100 in 1024px and 390px widths against `inputs/keyframe-expected.json` | Each card translation axis within 3 logical pixels and angle within 0.5° from expected, for every frame. |
| V2 | Visual | Inspect actual desktop and mobile screenshots, alongside `inputs/frame-*.svg` | Stacked cover composition at 0%, two unfolded cards at 100%; artwork and caption readable, colors and title match provided references; no clipping or overlapping text at open state and no horizontal scrolling. |
| F1 | Motion | Press Open; observe an intermediate progress value before endpoint; press Close, observe reverse before endpoint | Values advance from 0 to 1 and back. Endpoints settle with the intended route; motion is not just an instantaneous static swap. |
| F2 | Scrub | Start opening, then change range to 40% | Scene stops at 0.4; progress remains within 0.001 after 180 ms. A subsequent Open reaches 1. |
| F3 | Navigation | While open: rapid Next, Next, Previous; wait for settle; use Right and Escape | Final selected route is 2 (forest), image/title and description consistently match. Right selects 3; Escape closes. Old animations do not overwrite latest target. |
| F4 | Keyboard and accessibility | Tab to buttons, check visible focus; use arrow keys and Escape; reduced-motion system and explicit setting | Controls labeled and focus visible; both reduced-motion routes reach identical terminal pose without animation. Slider arrow keys remain native. |
| F5 | Reset | Activate Reset after changing route and opening | Route 1, closed pose, 0% progress; caption and card match source route 1. |
| Q1 | Quantitative | Run pure model test suite `node --test tests/motion.test.mjs` | All 13 tests pass, including independently specified keyframes, monotone bounded easing, wrapping and proportional durations. |
| Q2 | Browser evidence | Run `python tests/browser_test.py` using compatible Chromium, then inspect generated PNGs | Script exits zero and writes PASS JSON plus screenshot files for the final implementation; inspect images and report any visible issue separately. |
| L1 | Source | Review SOURCE_LICENSE.md and actual files | All text, data, artwork and code are original fictional materials or identified standard runtime dependencies. No accounts, credentials, real photos or private projects. Permissions include training, evaluation and modification. |
| U1 | Unique | Compare supplied brief/source/implementation to any prior submissions by author | Original travel album design and reversible page transitions; no reused submitted deliverable, commercial brand or customer material. |

A failing or missing browser check remains unverified, not automatically passed. Accessibility checklist includes visible keyboard focus (inspect actual page); automated tests check keyboard functionality, not a full accessibility certification.
