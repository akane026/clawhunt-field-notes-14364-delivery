# Motion reference recreation: FIELD NOTES | a pocket atlas
**Scenario:** a fictional small travel publisher commissions a responsive interactive album for its three short illustrated routes. No real photos or real travel data are used. The interface is a web motion study, not a booking service.

## Round 1: visual and movement
Recreate the supplied reference board (images under inputs, motion spec and storyboard) as an interactive self-contained HTML page. The closed album looks like three overlapping paper cards; pressing **Open album** unfolds the selected landscape card to reveal its caption card. The motion is a smooth, 1,000 ms reversible unfolding, with no abrupt title or image changes. Cards use the supplied color tokens, 360 × 260 logical-pixel desktop geometry, and a 960 × 500 stage. At mobile widths, the cards rearrange vertically using the 360 × 530 stage. Reproduce the positions and angles of the three supplied keyframes (0, 400 and 1,000 ms), with a maximum of 3 logical pixels positional error. Use the three original landscape drawings as provided, not third-party assets.

## Round 2: interactive behavior and accessibility
- Add previous/next buttons and numbered destination indicators to navigate the three routes. When changing pages from an open album, close the outgoing cover before changing the illustration/title, then open the requested route. A rapid series of clicks should settle on the latest selected route without stale transitions. Navigation is cyclic.
- Include a progress slider (0 to 100%) that scrubs the current unfolding; it must pause the animation immediately. Open/close must then continue from the scrubbed position. A Reset action returns to route 1 and the closed position.
- Keyboard: Left/Right changes route when focus is not on the slider; Escape closes the album. All controls have visible focus and accessible names. The user's prefers-reduced-motion setting or explicit Reduce motion checkbox must snap to the same final state with no waiting.
- At 390px and 1024px viewport widths, no horizontal scrolling. Labels, navigation and caption text must remain readable, with no clipped cards. The album should run locally without external services or a login.

## Deliverable
Original brief, reference storyboard/source data, full runnable reference code with start instructions, binary rubric and traceable test results or explicit limits. The material is an original AI-created fictional design exercise, not claimed to come from a real client.
