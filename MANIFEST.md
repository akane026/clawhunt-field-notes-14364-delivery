# FIELD NOTES — order #14364

|Part|Location|Purpose|
|---|---|---|
|1. Original task|brief/BRIEF.md|Fictional client, two rounds, fixed keyframes and behavior requirements|
|2. Input assets|inputs/|Three original vector scenes, reference design keyframes at 0/400/1000 ms, geometry, timing and route data|
|3. Reference implementation|reference/|Complete runnable static web app; see reference/README.md for launch instructions|
|4. Acceptance rubric|rubric/RUBRIC.md|Binary visual, functional, quantitative and source checks|
|Test and evidence|tests/, evidence/|Pure model tests and actual browser verification scripts; recorded status and any limits|
|Source/permissions|SOURCE_LICENSE.md|Originality and training/evaluation/modification license|

**Run:** `python3 -m http.server 8765 --directory reference` from this directory then open localhost:8765. No external assets or account required.

The fictional album contains three original illustrated landscapes, with a reversible folding transition, deterministic scrub and responsive desktop/mobile geometry. Test the resulting browser render, not just the provided static reference design.
