# Christmas 2026 Archive — BingAn PCs

This folder preserves the December 2026 Christmas promotional copy so it can be restored cleanly next December.

## What is archived / preserved
- `student-pc-bundles-christmas-2026.html` — full backup of the December 2026 `student-pc-bundles.html` page (marked `noindex, nofollow` and blocked in `robots.txt`).
- `../../assets/posters/BingAn-PCs-Christmas-Flyer.pdf` — original 2026 Christmas flyer PDF (kept at its original path).
- `../../js/christmas.js` — falling snow, festive lights, snowman, and hat script (kept at its original path).
- `.christmas` CSS rules inside `../../css/styles.css` (kept intact).

## How to preview or re-enable next Christmas
- **Automatic seasonal window:** `js/main.js` automatically enables the `.christmas` snow/lights theme every year from **1 Dec through 26 Dec (inclusive) SGT**.
- **Manual preview anytime:** append `?season=christmas` to any page URL (or `?season=off` to disable during December).
- **Restore the Christmas student bundle copy:**
  ```bash
  cp archive/christmas-2026/student-pc-bundles-christmas-2026.html student-pc-bundles.html
  ```
  (Remove the `<meta name="robots" content="noindex, nofollow" />` line before pushing live, and check if you want to keep the light theme or dark theme.)
