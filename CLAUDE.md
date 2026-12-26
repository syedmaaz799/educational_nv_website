# Working on this site

Read `DESIGN.md` before changing how anything looks, moves or sounds. The rules there are strict, and the "No AI slop" list is the most important one.

- The website is **one page**, `src/pages/index.astro`. Never add another page. New content becomes a part of this page, or a row that opens. `404.astro` is only the message for a wrong address.
- Keep the page short: a summary first, and the details open in place. Say each thing once.
- Astro, plain TypeScript and hand-written CSS. No UI library.
- Facts come only from `src/data/program.ts` and `src/settings.ts`. Never invent a price, date, review, number, partner or badge. If something is unknown, leave it `null`: the page then hides it, and one friendly sentence in "How to join" covers what is missing.
- Never publish trainer names, trainer scripts, lesson timings or planning notes.
- Write simple, friendly English in short sentences. The everyday words come first, the technical name second.
- One accent colour, and it means "next step" or "it worked". Weeks have no colours of their own.
- The name NeuralVarsity is always `<span class="nv" translate="no">`. The crest is never changed, cropped or put in a box.
- Put program text on a page with `<Text of={...} />`. It keeps words such as "low-cost" on one line.
- Example pictures live in `src/components/pictures/` and use the unit `u` (see `src/styles/pictures.css`). Check the wide and the narrow form.
- Anything that opens uses the same markup as the other rows: `data-folds`, `.fold`, a button in a heading, and `.body` (see `src/scripts/folds.ts`). Rows can lie inside a row, like the days in a week. Do not add a new kind of interaction.
- Link to a place on the page with its id: `#projects`, `#syllabus`, `#questions`, `#join`, `#project-4`, `#week-2`, `#day-17`. The script opens what the link points to.
- After a click, the answer must be on the screen, and nothing else may jump.
- Everything interactive starts in `src/scripts/site.ts`. Keep it as the only bundled script, so that the site still opens by double-clicking `dist/index.html`. Small shared scripts use `is:inline`.
- Before you finish: `npm run check`, `npm run build`, `npm test`, and look at the result at 390px and 1440px wide.
- After a change to the plan or to the top of the page, run `npm run files` to make the PDF and the link picture again. The PDF is the syllabus part of the page with the paper sizes from `scripts/plan.css`.
