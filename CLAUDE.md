# Working on this site

Read `DESIGN.md` before changing how anything looks, moves or sounds. The rules there are strict, and the "No AI slop" list is the most important one.

- Astro, plain TypeScript and hand-written CSS. No UI library.
- Facts come only from `src/data/program.ts` and `src/settings.ts`. Never invent a price, date, review, number or badge. If something is unknown, leave it `null` and the page says "To be announced".
- Never publish trainer names, trainer scripts, lesson timings or planning notes.
- Write simple, friendly English in short sentences. Explain a technical word where it first appears.
- A week's paper colour (`.w1` to `.w4`) is only for things that belong to that week.
- The name NeuralVarsity is always `<span class="nv" translate="no">`. The crest is never changed, cropped or put in a box.
- Put program text on a page with `<Text of={...} />`. It keeps words such as "low-cost" on one line. Titles get `<Text of={...} title />`.
- After a tap, the answer must be on the screen, and nothing else may jump. See "Motion" in `DESIGN.md`.
- Everything interactive on the home page starts in `src/scripts/home.ts`. Keep it as the only bundled script, so that the site still opens by double-clicking `dist/index.html`. Small shared scripts use `is:inline`.
- Before you finish: `npm run check`, `npm run build`, `npm test`, and look at the result at 390px and 1440px wide.
- After a change to the plan, run `npm run files` to make the PDF again.
