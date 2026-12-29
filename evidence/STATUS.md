# Verification status
- 13/13 pure model tests passed from the original and clean extracted package; motion JS and input geometry were unchanged in the final responsive fix.
- Real headless Microsoft Edge 159.0.4402.72 (Playwright 1.60.0, macOS arm64): 83 assertions passed on the final reference implementation, including desktop and mobile 0/400/1000 ms transforms, real playback/reversal, rapid navigation, keyboard, reduced motion and visible scrub controls.
- Full-page visual inspection caught a clipped mobile scrub slider in the earlier version; it is now on its own row. The final eight images were visually inspected, and the mobile slider and focus outline are visible.
- Actual browser screenshots and measured pose/progress before and after capture are in actual-browser/; execution.json identifies exactly which implementation and test files were exercised. The older static reference renders are design assets, not browser screenshots.
- A read-only GitHub Actions workflow is included for reproducibility; any CI run is separate from the verified macOS run.
