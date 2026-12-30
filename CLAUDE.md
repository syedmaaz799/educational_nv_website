# Working on this site

Read `DESIGN.md` before changing how anything looks, moves or sounds. The rules there are strict, and the "No AI slop" list is the most important one.

## The rules

- The website is **one page**, `src/pages/index.astro`. Never add another page. New content becomes a part of this page, or a row that opens. `404.astro` is only the message for a wrong address.
- It must feel **live**. Every part shows real work that starts by itself, and every part has its own layout and its own idea of movement. Never replace a moving example with a still picture, and never make a part move without a reason. Only the street in "How to join" waits for the visitor (see below).
- Say each thing once. Everything important is on the page without a click. Plus signs are only for the syllabus and the questions.
- Astro, plain TypeScript and hand-written CSS. No UI library and no animation library.
- **Colours live only in `src/themes/`.** The website has two themes, `dark-premium` and `original`, and `activeTheme` in `src/theme.config.ts` says which one is active. Never write a colour into a component: name a role, such as `var(--c-win)`. Every change must look right in both themes, and the `original` theme never changes. No button for it, no script for it, and no switching by the device of the visitor.
- Facts come only from `src/data/program.ts` and `src/settings.ts`. Never invent a price, date, review, number, partner or badge. If something is unknown, leave it `null`: the page then hides it, and one friendly sentence in "How to join" covers what is missing.
- Never publish trainer names, trainer scripts, lesson timings or planning notes.
- Write simple, friendly English in short sentences. The everyday words come first, the technical name second.
- The name NeuralVarsity is always `<span class="nv" translate="no">`. The crest is never changed, cropped or put in a box.
- Put program text on a page with `<Text of={...} />`. It keeps words such as "low-cost" on one line. Inside a flex box, put a `<span>` around it.
- Link to a place on the page with its id: `#projects`, `#project-4`, `#journey`, `#how`, `#tools`, `#syllabus`, `#week-2`, `#day-17`, `#questions`, `#join`. The script opens what the link points to.
- After a click, the answer must be on the screen, and nothing else may jump.
- A visitor must never scroll up and down to understand one example. Its title, its words and the whole example fit on one screen (see "How everything fits the screen").

## Before you finish

1. `npm run check`, `npm run build`, `npm test`.
2. Look at it at 390 x 844, 1366 x 768, 1440 x 900, 1920 x 1080 and at 844 x 390 (a phone on its side), **while it moves**. A still picture does not show an overlap that lasts for a moment. Record a video, or take many pictures one after the other.
3. Look at the wide and the narrow form of every example you touched. They are designed separately.
4. After a change to the plan, to the top of the page or of the active theme: `npm run build && npm run files`. It makes the PDF and the link picture again. The PDF is the syllabus part of the page with the paper sizes from `scripts/plan.css`, always in the original colours. The link picture shows the active theme.
5. After a change to a colour or a role: build and test with both themes, then set the active theme back. Change the tables in `DARK_PREMIUM_THEME.md` too. `ORIGINAL_COLOR_PALETTE.md` is a reference and never changes.

## How the examples work

An example is a small film made of HTML. The HTML holds the **finished** picture. `src/scripts/film.ts` only says when each part appears, and `src/styles/pictures.css` says how a part looks before that. Both files explain their attributes at the top (`data-film`, `data-in`, `data-type`, `data-do`, `data-first`, and the `-n` forms for phones).

- Sizes inside an example use the unit `u`: `14u` becomes `calc(14 * var(--u))`, so the whole example grows and shrinks like a photo. `.w` is only in the wide form, `.n` only in the narrow form.
- **Only the styles choose the form.** They set `--narrow: 1` where the narrow form begins, and the scripts ask with `isNarrow()` from `film.ts`. Never compare widths in a script: at the border the wires would belong to one form and the picture to the other.
- Outside the examples, write `px` as it should look on a normal screen. The build turns it into `rem`, and on screens wider than 2000px everything grows. Lines up to 4px stay thin.
- Wires are drawn by `src/scripts/wires.ts` from `data-from="chat r .4" data-to="agent l"`. They must not run through text.
- Windows and papers in an example may only touch at their empty edges. In the finished picture, nothing lies on a text.
- No headings inside an example. It has `role="img"` and an `aria-label` that tells the whole story. When you change a word in the picture, change it there too.
- All details in an example must agree: names, numbers, times and the order of the rows. Somebody will read them.

## How the colours work

- `src/themes/original.css` and `src/themes/dark-premium.css` begin with the colours of the theme (`--gold`, `--lamp`), then come the roles (`--c-…`): what has which colour. Both files need the same roles, or the build stops and names what is missing.
- `scripts/theme.mjs` writes the colours of the active theme into the styles and the drawings while the page is built. The roles are gone in the finished page, so the other theme can't flash and costs no weight.
- Use a role that says what the thing is. If there is none, add one to both files. In the original theme it gets exactly the colour that the thing had before.
- What only one theme needs stands at the end of its file. The theme is loaded before all other styles, so such a rule needs a higher specificity: begin it with `:root`, sometimes with `:root:root`.
- The setting is read once, when Astro starts. After a change of `activeTheme`, start `npm run dev` again.

## How everything fits the screen

- `--room` in `global.css` is the screen without the bar. It uses `svh`, so nothing jumps when a phone hides its own bars. For sizes on phones, never use `vh` or `dvh`.
- An example in a `.fit` frame takes the largest size that fits into its width **and** its height. It never decides the height itself. `--tall` in `pictures.css` is the height of the form that is in use.
- A project is one screen: the block is as high as the screen, the text takes what it needs, and the example gets the rest. The numbers are at the top of the styles in `Projects.astro`: `--form` is height divided by width of the example, `--least` is the smallest width at which people can still read it. When you change the height of an example (`--h`, `--nh`), change `--form` too.
- The hero's examples are 1400 x 485 units in the wide form and 390 x 420 in the narrow form. Everything must lie inside. The shape of the stage chooses the form, not the width of the screen.
- On phones and tablets, the board, the day, the line and the text of the week are one pinned picture (`Journey.astro`). Only the text of this week is visible (`data-side="on"`).
- In "How to join", the part around the street decides how high it may be. With a height of its own the street takes its form for phones, and the view travels along with "You".
- That part is pinned while the visitor walks. It must fit under the bar with the lower half of "You" (`--pin-high`), so on low windows the houses get lower (`--v` in `Join.astro`). When a screen is still too low, the part is pinned a little higher.
- A link stops with the title close under the bar (`placeOf` in `links.ts`), so the whole part fits under it.
- The checks: `npm test fits` (the finished pictures on 17 screens), and while they play `npm test stage` (hero), `films` and `flight` (projects), `flows` (Day 1, class, tools, questions), `weeks` (journey), `leaves` (calendar) and `street`.

## How the street works

In "How to join", the visitor leads "You" from project to project. This is a wish of the owner, so never add a timer or a loop here.

- `skyline()` in `scenes.ts` is the only thing that leads the street. It says where "You" are (`data-now`: 0 is the start, 1 to 8 are the houses, 9 is the roof) and which houses have light (`in`). The styles in `Skyline.astro` make the way there, so every step ends at a house, also when somebody stops or turns around.
- **One scroll brings one project**, however far it goes: a notch of the wheel, a swipe, a move on a trackpad, a key. Never count events, because one move on a trackpad sends dozens of them. Only a scroll that is longer than a screen brings more.
- `.pin` in `Join.astro` is what stays on the screen, and `.way` under it is as high as the page moves meanwhile. Its height changes only when a scroll begins or has ended, and only where nobody sees it. So the next scroll after the roof goes on to the footer.
- On a tall screen the footer is on the screen too. Then it waits there with the street (`.foot.waits`).
- `npm test street` walks through the street on 17 screens, and once more in real time.

## Traps

These cost time before. Please don't step into them again.

- **Three states.** `live` is on `<html>` only when the script runs and the visitor did not ask for less motion. `js` is there whenever the script runs. Every rule that hides something "before it starts" must begin with `.live`. Otherwise it stays hidden for people without JavaScript or with less motion.
- **Scoped styles.** Inside the `<style>` of a component, write classes that a script sets with `:global()`: `:global(.live)`, `:global(.in)`, `:global(.done)`, `:global(.out)`.
- **`:global()` at the end makes a rule weaker**, because Astro adds its own attribute only to the other parts. `.net :global(.w1)` loses against a rule that ends in an element. Write `.net path:global(.w1)`.
- **The class `in` belongs to the films.** Don't use it for anything else.
- **Old leaves before new arrives.** Put the delay on the thing that arrives. If both change at the same time, two texts lie on each other for a moment. `.swap` does this for texts in one place. Windows and paper are never half transparent for longer than about 90ms, or what is behind them shines through.
- **Keep the ground, change only the words.** When a button turns from "Send" into "Sent", the button stays and only its content changes (`.do.swap`). If two buttons fade into each other, what is behind them shines through. The thinking dots end 0.12 seconds before the answer comes.
- **Typed texts must not jump.** The hidden rest of a text keeps its space, and the cursor is only painted. Never put a box between two letters, and keep `text-wrap: wrap` for typed texts. `npm test typing` measures every letter.
- **Low screens.** A phone on its side needs its own rules. They all begin with the same line, `(max-width: 67.49em) and (max-height: 32em) and (orientation: landscape)`. The journey has no `max-height`, because a tablet on its side needs the two columns too, and `side` in `scenes.ts` must stay the same as there.
- **Sticky things can hide their own text.** If a pinned part is taller than the screen, its last lines are never seen. `scenes.ts` writes the height of the lesson into `--high` for this reason. `npm test pinned` measures every line.
- **What follows the scroll must finish by itself.** A visitor can stop anywhere. Use `between` in `scroll.ts`, or let the scroll only start a movement that then runs in its own time, like `toolboard()` and `skyline()` in `scenes.ts`.
- **Look into `src/themes/` before you name a style value.** `--rise` and `--go` sound like movement, but they are colours of the original theme. Once, the street used these names for its waits, and the dark houses lost their walls.
- **What is pinned does not say how far a visitor was.** Its place on the screen is always the same. So `remember()` in `links.ts` takes the whole part, and the Back button returns to the same house.
- **Only one thing may move a part.** Once, the scroll and a clock both moved the tool logos, and every turn of the wheel gave them a push. Now the browser flies them alone (`element.animate`) with `translate`, `rotate` and `scale`, and the mouse and the work use `transform`. Don't use transitions or CSS animations for such a flight: `.cut`, `.film:not(.run)` and `.still` switch them off inside a film. `npm test landing` follows every logo on every frame.
- **The wall in the hero has its numbers in two files.** The places and the zoom in `Hero.astro` and in `tour.ts` must be the same, for phones and for large screens.
- **A frame with `container-type: size` has no height of its own.** In a flex box its `flex-basis` needs a length. With `auto`, everything inside gets the height 0. The same is true for the stage of the hero: with `flex: 1` alone, the browser lays out all four examples twice, and the page starts more slowly.
- **The unit `--u` is a real length** (`@property` in `pictures.css`). The browser works out its formula once for every picture. As normal text, the formula would be worked out again for each of the hundreds of sizes, and scrolling would stutter on slow phones. Because of that, `--u` always has a value, and `var(--u, something else)` never uses the something else. Safari is the exception: when a visitor zooms the page, it enlarges such a length twice, so there the unit stays normal text. Use `u` only inside an example, then both ways give the same picture.
- **Safari may give a `pretty` text one line more than it needs.** In a picture with a fixed height, the last line would then be cut. So `pictures.css` sets `text-wrap: wrap` for Safari in every picture. Chrome does not add lines, so its tests cannot see this.
- **In the launch kit, a new paper flies in behind the older ones** (`--z`). In front of them it would cover their text on its way.
- **A long question in a field with one line** (`data-line`) moves to the left while it is typed, like in a real field.
- **The calendar and the list of days belong together.** `calendar.ts` marks the day in the list, and `folds.ts` tells the calendar what a visitor opens.
- **Pictures far from the screen are not drawn** (`content-visibility` in `pictures.css`), so the page starts fast. Nothing may stick out of a picture by more than 200px. A screenshot of the whole page shows empty places for the same reason: scroll through it instead.
- **Read sizes first, change things afterwards.** A script that reads and writes in turns makes the page stutter.
- **`translate` and `transform` make a box the anchor** of everything inside it that is placed with `position: absolute`.
- Only `transform`, `opacity` and drawn lines may move. Never use `transition: all`.
- The build shortens the marks that Astro puts on every element (`data-astro-cid-…` becomes `data-c0`, see `astro.config.mjs`), because the page must stay below 100 KB. Never write such a mark by hand.
- Everything that moves or opens starts in `src/scripts/site.ts`. Keep it as the only bundled script, so that the site still opens by double-clicking `dist/index.html`. Small shared scripts use `is:inline`.
- Rows that open use the same markup everywhere: `data-folds`, `.fold`, a button in a heading, and `.body` (see `src/scripts/folds.ts`).
- The page on paper has its own rules in `src/styles/print.css`. A new part probably needs a line there. The dark theme takes the original colours for paper (at the end of its file).
- **Some things are light in the dark theme:** paper, tiles, the calendar, the two bright blocks. Words on them need `var(--ink)`. The list is at the end of `src/themes/dark-premium.css`. The check for weak colours looks at the grounds of the parent elements, not at drawings behind a text.
