# The Dark Premium theme

| | |
| --- | --- |
| Name of this look | `dark-premium` |
| In one sentence | A lecture hall at night: the green of a school board, dark wood, chalk, and the light of a brass lamp. |
| Which theme is active | `activeTheme` in `src/theme.config.ts` |
| The colours of this theme | `src/themes/dark-premium.css` |
| The look before it | `src/themes/original.css`, described in `ORIGINAL_COLOR_PALETTE.md` |

**What is in this file:** [Switch between the themes](#switch-between-the-themes), [The idea](#the-idea), [The rules](#the-rules), [Base colours](#base-colours), [Grounds](#grounds), [Text](#text), [Brass, jade and coral](#brass-jade-and-coral), [Buttons, links and states](#buttons-links-and-states), [Lines, edges and shadows](#lines-edges-and-shadows), [Wires](#wires), [Good, waiting, wrong](#good-waiting-wrong), [Colours in movement](#colours-in-movement), [Part by part](#part-by-part), [The examples](#the-examples), [Easy to read](#easy-to-read), [Browser, paper, PDF and link picture](#browser-paper-pdf-and-link-picture), [Brand files](#brand-files), [How the themes work](#how-the-themes-work), [All roles in both themes](#all-roles-in-both-themes)

## Switch between the themes

One line in `src/theme.config.ts` decides:

```ts
export const activeTheme: ThemeName = 'dark-premium';
```

**To restore the original look,** change this line:

```ts
export const activeTheme: ThemeName = 'original';
```

Then build the website again:

```bash
npm run build
```

That is all. The page then has exactly the colours it had before this theme. To come back, write `'dark-premium'` again and build. If `npm run dev` is running, stop it and start it again.

The picture that people see when they share a link shows the top of the page. After a change of the theme, make it again too (this needs Playwright, see `README.md`):

```bash
npm run files
```

Good to know:

- Only colours change. Texts, sizes, places and movements are the same in both themes.
- Visitors have no button for it, and the website does not follow the setting of their device. You decide.
- The other theme is not in the finished page at all. So nothing can flash while the page loads.
- Paper and the PDF look the same in both themes.

`ORIGINAL_COLOR_PALETTE.md` describes two more ways back: with Git, and by hand.

## The idea

**A lecture hall at night.** The boards are green, the writing is chalk and the desks are dark wood. The room is dark, but one brass lamp is on. It always shines on the thing that counts right now.

This picture comes from the brand. NeuralVarsity is a place where people learn, and everything on the page is work that somebody does there. So every colour is a material from this room, and every material has one job:

| Material | Colour | Its job |
| --- | --- | --- |
| The dark room | `#07120e`, `#030806` | The page, and the two quietest parts of it |
| The board | `#0a3225` | The parts where somebody teaches or shows something: the top of the page, projects, the live class, the way to join |
| Wood | `#281d18` | The parts where somebody sits down and works: projects, the recorded lesson, the syllabus |
| Chalk | `#f5f0e4` | Headings, names and main texts |
| Paper | `#f4ead7` | Real things: notes, documents, posts, the calendar |
| Brass | `#efc262` | What is alive, what is chosen, what comes next |

**Why it feels premium.** There are few colours, and they belong together, like the materials of a good room. The dark grounds are not grey or black: they are green and brown, so they stay warm and deep. There is one light, and it is never decoration. There are no gradients for decoration, no neon and no glass.

**What else was possible.** Four directions were tried on the finished page, with the same parts side by side:

| Direction | Decision |
| --- | --- |
| Midnight blue with champagne | Elegant, but close to the original look and to many other dark websites |
| Oxblood with apricot | Warm, but a red ground fights with "wrong" and "crossed out" |
| Petrol with brass | Strong, but teal and orange is a pair that everybody has seen on film posters |
| **Green board, wood and brass** | **Chosen.** It belongs to learning, it is rare for a technology school, green and brown grounds can take turns, and brass is very clear on both |

The crest keeps its white lines and its own dark blue. Dark blue and dark green are an old pair of school colours, and on the board its white lines look like chalk.

## The rules

1. **Brass is a signal, never decoration.** What is brass is alive, chosen or the next step. Only two large areas may have it: "This is Day 1" and project 8, the student's own project.
2. **Programs are dark, real things are light.** Windows, chats and sheets are dark, like a screen in the evening. Paper, notes, posts, the calendar, a customer's website and a house with light are light, as if the lamp shines on them. So the eye finds the result first.
3. **Two parts beside each other never have the same ground.** Green, brown and the dark room take turns. This keeps the rhythm of the original page.
4. **Depth comes from edges, not from long shadows.** Nobody sees a shadow on a dark ground. So a window has a thin edge of light and a short shadow.
5. **Two greens, two jobs.** The dark green of the board is a ground. The lighter green, jade, is a sign, and it means "done".
6. **Coral is rare.** It means crossed out, wrong or over.
7. **Known things keep their known colours:** the logos of the tools, Telegram, a blue appointment in a calendar, green leaves.

## Base colours

They are at the top of `src/themes/dark-premium.css`. Everything else is built around them.

| Variable | Value | What it is for |
| --- | --- | --- |
| `--night` | `#07120e` | The ground of the page: the dark hall |
| `--midnight` | `#030806` | The darkest ground: the four weeks and the footer |
| `--board` | `#0a3225` | The green of a school board: the dark sections of the page |
| `--desk` | `#281d18` | Dark wood: the quiet sections |
| `--lamp` | `#efc262` | The light of a brass lamp: what is alive, chosen or comes next |
| `--chalk` | `#f5f0e4` | Headings, names and main texts, like chalk on a board |
| `--ink` | `#102019` | Words on everything that is light: paper, tiles, brass |
| `--steel` | `#adc4b8` | Supporting text on the board |
| `--soft` | `#bab3a8` | Supporting text on the page and on wood |
| `--line` | `#483d36` | Lines on the page and on wood |
| `--screen` | `#171e1b` | The inside of a window: software is dark |
| `--paper` | `#f4ead7` | Paper, posts and lit houses: real things are light |
| `--jade` | `#3d9e71` | A step that worked |
| `--coral` | `#e57157` | What is over, wrong or crossed out |

## Grounds

From dark to light:

| Ground | Value | Where |
| --- | --- | --- |
| Midnight | `#030806` | The four weeks, the footer, phones in the examples |
| Night | `#07120e` | The page: "You can start from zero", "What you will build", the tools, the questions, the 404 page |
| A field or a board inside a window | `#0f1513` | One step deeper than the window |
| Screen | `#171e1b` | The inside of windows, the note "What you make and learn", the days of an open week |
| Wood | `#281d18` | Projects 1, 3, 5 and 7, the recorded lesson, the syllabus, the automation |
| Board | `#0a3225` | The bar, the top of the page, projects 2, 4 and 6, the live class, the channel of the tools, an open week, the AI agent, "How to join" |
| Something quiet that lies on wood | `#352a23` | A closed week |
| Something quiet that lies on the board | `#1a4736` | Tools of the agent, people in a call, buttons under the pointer |
| Brass, a little calmer than the signal | `#eabb5c` | "This is Day 1" and project 8 |

From the top of the page to its end:

| Part | Ground | Headings | Supporting text | Lines |
| --- | --- | --- | --- | --- |
| Header and menu | Board | Chalk | `#adc4b8` | `#295342` |
| Top of the page | Board, with dots `#295342` | Chalk | `#adc4b8` | `#295342` |
| You can start from zero | Night | Chalk | `#bab3a8` | |
| This is Day 1 | Brass `#eabb5c`, chat window `#171e1b` | `#102019` | `#102019` | |
| What you will build | Night | Chalk | `#bab3a8` | `#483d36` |
| Projects 1, 3, 5, 7 | Wood | Chalk | `#bab3a8` | `#483d36` |
| Projects 2, 4, 6 | Board | Chalk | `#adc4b8` | `#295342` |
| Project 8 | Brass `#eabb5c` | `#102019` | `#3d3210` | |
| From beginner to builder in four weeks | Midnight | Chalk | `#adc4b8` | `#295342` |
| Every learning day has two parts | Wood, then the board for the live class | Chalk | `#bab3a8`, `#adc4b8` | |
| You learn which tool does which job | Night, with a channel in the green of the board | Chalk | `#bab3a8` | `#295342` |
| All 24 days, one by one | Wood, calendar on paper | Chalk | `#bab3a8` | `#483d36` |
| Questions before you join | Night, the automation on wood, the AI agent on the board | Chalk | `#bab3a8`, `#adc4b8` | `#483d36` |
| How to join | Board, under the street midnight | Chalk | `#adc4b8` | `#295342` |
| Footer | Midnight | Chalk | `#adc4b8` | `#295342` |

## Text

The number is the contrast. 4.5 is needed for normal text and 3 for large text.

| Text | Colour | Contrast |
| --- | --- | --- |
| Headings, names and main texts | `#f5f0e4` | 16.7 on the page, 14.4 on wood, 12.3 on the board, 17.7 on midnight |
| Supporting text on the page and on wood | `#bab3a8`, a warm grey | 9.1 and 7.8 |
| Supporting text on the board and on midnight | `#adc4b8`, a green grey | 7.5 and 10.9 |
| Main text in a window | `#f5f0e4` | 14.9 |
| Supporting text in a window | `#b2beb7` | 8.8 |
| The smallest words in a window: times, hints, numbers of rows | `#9faba4` | 7.1, in the bar of a window 6.0 |
| Words on paper | `#102019`, small ones `#5f5749` | 14.1 and 5.9 |
| Words on brass | `#102019` | 10.1 |
| Words on the two brass blocks | `#102019`, supporting ones `#3d3210` | 9.4 and 7.0 |
| The name of the program, the numbers of the weeks | `#efc262` | 8.3 on the board, 12.0 on midnight |
| Large words that are crossed out | `#6a7872`, with a coral line | 4.1 |

## Brass, jade and coral

| Colour | Value | It means |
| --- | --- | --- |
| Brass | `#efc262` | The gold button, the open tab, "You", the data in a wire, the tool that works right now, the way so far |
| Brass as a pen | `#f4d68f` on paper, `#7f5f1e` behind chalk | Words that are marked |
| Brass as a shade | `#43361b` | The newest row, a file that is read, rows that were found |
| Jade | `#3d9e71` | A round sign with a tick, a switch that is on |
| Jade as a light | `#6bbd96` | A button that has done its work, "Online", a source |
| Coral | `#e57157` | Crossed out, wrong, over |

## Buttons, links and states

"Pointer" is a mouse over it. "Pressed" is a finger or a click, or something that stays chosen.

| What | At rest | Pointer | Pressed or chosen |
| --- | --- | --- | --- |
| Main button | Brass `#efc262`, words `#102019` | Chalk `#f5f0e4` runs in from the left, words `#102019` | |
| "How to join" in the header | No ground, frame `#51806c`, words `#f5f0e4` | Chalk, words `#102019` | After the top of the page: brass, words `#102019` |
| Links in the header | `#f5f0e4` | A brass line | |
| Pause in the header | `#adc4b8` | `#f5f0e4` on `#1a4736` | `#102019` on brass, with the pointer on chalk |
| Links in the menu | `#f5f0e4`, line `#295342` | | Brass |
| Links in the footer | `#f5f0e4` | Brass | |
| Links in a text | Colour of the text, line 42% of it | Line in the full colour of the text | |
| Links with a line (`.go`) | Colour of the text, line in the same colour | A brass line runs over it | |
| Tabs in the top of the page | `#adc4b8`, line `#295342` | `#f5f0e4` | `#f5f0e4`, the line fills with brass |
| The five tasks on Day 1 | Light brass `#f4d68f`, words `#102019` | `#f5f0e4` | `#102019`, words `#f5f0e4`, line `#295342` that fills with brass |
| Round button "send" | `#f5f0e4`, arrow `#102019` | | Brass for a short moment |
| The switch "Paused" and "Running" of a project | Off `#6a7872`, on the brass block `#5f5749`, knob `#fffdf7` | | On `#3d9e71`, on the brass block `#235945` |
| Close, in the note | On the board, sign `#f5f0e4` | Ground `#1a4736` | |
| Back and next, in the note | On `#171e1b` | Ground `#242c29` | Ground `#242c29` |
| Rows that open | Colour of the text, plus sign in the same colour | A brass line under the words | |
| A week | `#352a23`, number brass on `#07120e` | A brass line under the words | The green of the board, number `#102019` on brass |
| A tool | Tile `#f5f0e4` | A note in brass, words `#102019` | While it works: a brass ring |
| The day that the calendar shows | | | A brass mark beside the row, a brass ring around the week |
| What the keyboard is on | | | A frame of 3px in brass, on the brass blocks in `#102019` |
| Text that somebody selects | | | `#102019` on brass, on the brass blocks `#f5f0e4` on `#102019` |

## Lines, edges and shadows

`u` is the unit of the examples (see `CLAUDE.md`).

| What | Value |
| --- | --- |
| Lines on the page and on wood | `#483d36` |
| Lines on the board and on midnight | `#295342` |
| Lines in windows and sheets | `#2f3735` |
| Lines on paper | `#d8ceba` |
| The edge of a field | `#46534e`, and a light `rgba(239, 194, 98, 0.36)` around the field in which somebody writes |
| The edge of a window | `rgba(245, 240, 228, 0.14)`, 1px: a little chalk |
| Everything that lies on something | `0 10u 22u -12u rgba(0, 0, 0, 0.7)`: one short shadow for all |
| Windows on the brass blocks | `rgba(0, 0, 0, 0.3)` near, `rgba(50, 30, 0, 0.6)` far: a brown shadow, because black looks dirty on brass |
| The page behind the note "What you make and learn" | `rgba(0, 0, 0, 0.7)` |

## Wires

A wire has three lines: one waits, one draws itself when the wire is in use, and one is the short light that runs through it.

| Where | Waits | In use | Light |
| --- | --- | --- | --- |
| On the board and on midnight | `#51806c` | Brass | `#fffdf7` |
| Inside windows, and between the eight projects | `#5c6e66` | Brass | `#fffdf7` |
| The automation in the questions, on wood | `#756a5c` | | |
| The wall of the house with the bell | `#756a5c` | Brass | |

A label that travels along a wire is chalk with dark words, so it is the lightest thing on its way.

## Good, waiting, wrong

A colour never says it alone. There is always a tick, a sign or a word.

| Meaning | Colours | What says it too |
| --- | --- | --- |
| Done | Round sign `#3d9e71`, label `#1a4736` with words `#9ce8bf`, button `#6bbd96` with words `#102019` | A tick, or a word such as "Sent" and "Saved" |
| Online | `#6bbd96` with words `#102019` | The word "Online" |
| Please check | `#4e3f1f` with words `#f4d68f` | The words "Please check" |
| Wrong | `#e57157` with `#102019` | The sign "!" |
| A class is live | A dot `#e57157` | The words "Live class" |
| Priority low, medium, high | Labels `#2f3735`, `#4e3f1f`, `#643227`, words `#b2beb7`, `#f4d68f`, `#f6b5a2` | The words |
| Weak answer, good answer | `#b2aea0`, `#cdebdb` | The words "Could be for any shop" and "Made for your customers", with a cross and a tick |
| Works right now | A brass ring | A movement |
| Somebody thinks | Three dots `#9faba4` | They jump |

## Colours in movement

The movements are the same in both themes. These are the few places where a colour changes in time. Every change goes from one colour of this theme to another, so there is no flash.

| What happens | From | To |
| --- | --- | --- |
| A row arrives in a sheet | `#7f5f1e` | `#43361b` for the newest row, later its own ground |
| "Send" is pressed | `#f5f0e4` | Brass for a moment, then back |
| A button does its work | "Send" `#f5f0e4` | "Sent" `#6bbd96` |
| "Publish" in project 7 | `#f5f0e4` | Pressed brass, then "Online" `#6bbd96` |
| A page is read | A light `rgba(239, 194, 98, 0.36)` runs over it | The place that was found: `#f4d68f` |
| A document is read, week 4 | Paper with lines `#d8ceba` | Brass with lines `#a97e33` |
| A file is read, project 3 | No ground | `#43361b` |
| Rows are marked, third example | No ground | `#43361b` with a dot `#6bbd96` |
| A step in the live class | Edge chalk | Edge coral, then jade |
| The bell rings in the lesson | Bell coral, window `#07120e` | Bell, lamp and wires brass, window `#ffd98a` |
| The street: a house gets light | `#224d3d`, sign `#295342` | `#f4ead7` or `#f5f0e4`, sign `#d8ceba`, and brass for the last one |
| Progress lines | `#295342` | Brass, in the recorded lesson coral |

## Part by part

| Part | What the colours do there |
| --- | --- |
| Header | The green of the board, also in the bar of the browser on phones. "How to join" gets its brass only after the top of the page, because there the main button already has it. |
| Menu on phones | The same green on the whole screen, chalk links, thin lines. |
| Top of the page | The board with quiet green dots. The four examples lie on it as dark windows with a thin edge of light. The brightest things are the title, the brass button and the tiles of the tools. |
| You can start from zero | The dark room. What nobody needs is grey with a coral line, and what you need is marked with a brown pen. |
| This is Day 1 | The first of two brass blocks. After the dark room it is like opening a door. The dark chat window on it is easy to find. |
| What you will build | Wood and board take turns behind the eight projects, with the dark room between them. A brass wire switches on one after the other. |
| From beginner to builder in four weeks | Midnight, the quietest ground, because this is the part with the most movement. The AI is chalk and "You" is brass from the first week to the last. |
| Every learning day has two parts | The lesson is a brick house at night. Its bricks are warm (`#503428`, `#69483a`), and its door is green like a board. The page goes through this door and is in the class, which has the same green. |
| You learn which tool does which job | Every logo lies on a chalk tile, so also the black ones are easy to see. The channel in which they work together is green. |
| All 24 days, one by one | The calendar is paper under a lamp: the only light thing on the wood. An open week turns green, and its days lie on a dark sheet. |
| Questions before you join | The automation stands on wood and the AI agent on the board. So two things that people mix up look different at once. |
| How to join | The houses without light are a little lighter than the board. When "You" arrive, the house gets paper walls and light. The last house, the visitor's own idea, is brass. |
| Footer | Midnight again. The name NeuralVarsity is chalk, as wide as the page. |
| The 404 page | The dark room with the same header and footer. |

The eight projects:

| Project | Ground | What the colours do there |
| --- | --- | --- |
| 1. An AI toolkit, and texts for a small business | Wood | Quiet dark windows. The photos of the plants and the logos on their chalk tiles are the light in them. |
| 2. A library of prompts that work | Board | The names of the four parts are marked with a pen. The weak answer is grey, the good one is mint. The library is a box with paper cards, and the newest card is brass. |
| 3. A launch kit for a new product | Wood | The conversation is dark, and what comes out of it is light: the note, the sheet of paper, and three posts in green, coral and mint. |
| 4. An automation that answers new customers | Board | A dark board with windows for the form, the sheet, the answers and the calendar. The AI stands between them as a light tile, and brass wires join them. Low, medium and high have their own colours. |
| 5. An assistant that knows your documents | Wood | The handbook is light paper. The place that was found is marked, and the answer names its source. |
| 6. A chat helper on Telegram | Board | Telegram in its own night colours: `#0e1621`, `#202b36`, `#2b5278` and its blue `#2391cc`. The sheet beside it is dark too, with brass stars on the rows that the visitor wanted. |
| 7. A website or app you publish online | Wood | The program is dark, and the website of the plant shop stays light, because it belongs to the customer. |
| 8. A project of your own choice | Brass | The second brass block: the student's own project, shown in a dark video call. "You" has a brass ring. |

## The examples

An example is only convincing if people know it at once. So every kind of program keeps what makes it recognizable:

| Kind | How it looks in this theme |
| --- | --- |
| AI chat | Dark window. The person writes on green `#235945` at the right, the AI answers on grey `#242c29` at the left. The round sign of the assistant is light. |
| Sheet | Lines `#2f3735`, first row and numbers on `#242c29`, new rows in a shade of brass |
| Document and plan | Paper `#f4ead7` with dark words, more sheets lie under it |
| Email | Dark window with chalk words, and a green label when the email is sent |
| Calendar in a program | Dark window with a blue appointment `#2f6fe4` and white words |
| Automation | Dark board `#0f1513` with dots, light tiles with the real logos, and wires that turn brass |
| Website of a customer | Light, with the green and mint of the plant shop |
| Telegram | Its own night colours |
| Video call | Dark, with light round signs for the people |

The cursor is brass (in Telegram blue), so it is easy to follow while somebody types.

## Easy to read

The contrast was measured on the finished page, also in the middle of the movements, on nine sizes of screens. All texts reach the WCAG AA level. The closest pairs are:

| Pair | Contrast | Needed |
| --- | --- | --- |
| White words on the blue appointment | 4.6 | 4.5 |
| The sign of a house without light | 4.7 | 4.5 |
| Source of the answer in the fifth house | 4.9 | 4.5 |
| Dark words on coral | 5.4 | 4.5 |
| The word on the label "high" | 5.9 | 4.5 |
| Large words that are crossed out | 4.1 | 3 |
| A switch that is off, on the board | 3.0 | 3 |
| A wire that waits, on the board | 3.1 | 3 |
| A wire that waits, in a window | 3.1 | 3 |
| The frame of "How to join" in the header | 3.1 | 3 |
| White tick on jade | 3.3 | 3 |
| Jade sign in a window | 5.1 | 3 |

- The keyboard frame has a contrast of 9.8 on wood, 8.3 on the board and 9.4 on the brass blocks.
- Colour is never the only sign: see "Good, waiting, wrong". The chosen tab has a filled line, an open row has a minus sign, and links in a text have a line.
- Lines that only divide are quiet on purpose. No information depends on them. The houses without light are quiet too, because the light is the message, but their names can be read.
- Nothing changed for people who want less motion, who use only the keyboard, who have no JavaScript or who use their own colours (forced colours).

## Browser, paper, PDF and link picture

| What | Colours |
| --- | --- |
| Colour of the browser bar on phones | `#0a3225`, the same green as the header |
| Colour scheme | `only dark`, so the browser also draws its own parts, such as scroll bars, in the dark |
| A visitor prints the page | The original colours, because they are made for white paper: words `#0f1f3a`, supporting text `#44516a`, lines `#d3dce8`, marks `#ffc83d`. The rules are at the end of `src/themes/dark-premium.css`. |
| The PDF with the 4-week plan | Always the original colours. `scripts/make-files.mjs` builds the page for it with the original theme, whatever theme is active. |
| The link picture `public/images/share.png` | The top of the page in the active theme |

## Brand files

They are never changed, in no theme.

- The crest lies directly on the ground, without a box: on the board in the header, on midnight in the footer.
- The icons of the tab and the 24 logos of the tools are the same files as before.
- Some logos are black, for example ChatGPT and Cursor. So on dark grounds every logo lies on a chalk tile. The logo itself is not touched, and its place in the page is the same.

## How the themes work

| File | What it does |
| --- | --- |
| `src/theme.config.ts` | Says which theme is active. The only place for it. |
| `src/themes/original.css` and `src/themes/dark-premium.css` | All colours of the website. The first block has the colours of the theme, then its roles. Rules that only this theme needs come at the end. |
| `scripts/theme.mjs` | Writes the colours of the active theme into the page while it is built |

A **role** says what something is, not which colour it has: `--c-win` is "the inside of a window", `--c-live` is "what is alive". Styles and drawings only name roles. The build replaces each role with the colour of the active theme. There is no script for it in the page.

**To change a colour,** open the file of the theme and change the value. If it is a colour of the first block, such as `--lamp`, everything that uses it changes too.

**To add a role,** write it into both files. The build stops and names the role if one of them does not have it.

**To add a theme,** copy one of the two files, give it a new name, and add the name to `ThemeName` in `src/theme.config.ts`.

`npm test` checks that the page has the active theme, that every role has a colour, and that nobody writes a colour into a component. If you change colours, change the tables in this file too.

## All roles in both themes

A name in brackets is a colour from the first block of the theme.

Not in this list:

- What is painted the same way in both themes, such as leaves, pots, bread and water. These colours stand in the drawings themselves, see "Drawings" in `ORIGINAL_COLOR_PALETTE.md`.
- What is only for paper: `src/styles/print.css`, `scripts/plan.css` and the print rules at the end of `src/themes/dark-premium.css`.

### The page

| Role | What it is | Dark Premium | Original |
| --- | --- | --- | --- |
| `--c-browser` | The bar of the browser on phones | `#0a3225` (`--board`) | `#0f1f3a` |
| `--c-page` | The ground of the page | `#07120e` (`--night`) | `#ffffff` (`--white`) |
| `--c-text` | Headings and texts on the page | `#f5f0e4` (`--chalk`) | `#0f1f3a` (`--ink`) |
| `--c-focus` | The frame around what the keyboard is on | `#efc262` (`--lamp`) | `#0b7a57` (`--go`) |
| `--c-skip` | The link "Skip to the main content", which only the keyboard shows | `#f5f0e4` (`--chalk`) | `#0f1f3a` (`--ink`) |
| `--c-skip-text` | Words on the link "Skip to the main content" | `#102019` (`--ink`) | `#ffffff` (`--white`) |
| `--c-point` | The small dots in lists | `#9faba4` | `#8ea0b8` |

### Grounds

| Role | What it is | Dark Premium | Original |
| --- | --- | --- | --- |
| `--c-dark` | The dark sections: top of the page, projects 2, 4 and 6, live class, the agent, How to join | `#0a3225` (`--board`) | `#0f1f3a` (`--navy`) |
| `--c-deep` | The darkest ground: the four weeks and the footer | `#030806` (`--midnight`) | `#0a172e` (`--deep`) |
| `--c-tint` | The quiet sections: projects 1, 3, 5 and 7, the lesson, the syllabus, the automation | `#281d18` (`--desk`) | `#e9eef6` (`--paper`) |
| `--c-bright` | The two bright blocks: Day 1 and project 8 | `#eabb5c` | `#ffc83d` (`--gold`) |

### On dark grounds

| Role | What it is | Dark Premium | Original |
| --- | --- | --- | --- |
| `--c-dark-text` | Headings and names on dark grounds | `#f5f0e4` (`--chalk`) | `#fff` |
| `--c-dark-soft` | Supporting text on dark grounds | `#adc4b8` (`--steel`) | `#b7c5db` (`--steel`) |
| `--c-dark-line` | Lines and quiet frames on dark grounds | `#295342` | `#34507f` (`--edge`) |
| `--c-dark-frame` | The frame of the button "How to join" in the header, before it is filled | `#51806c` | `#34507f` (`--edge`) |
| `--c-dark-raised` | A quiet surface that lies on a dark ground | `#1a4736` | `#1a2f55` (`--rise`) |
| `--c-bright-soft` | Supporting text on a bright block | `#3d3210` | `#3d3210` |
| `--c-tint-line` | Lines on the quiet ground of the syllabus | `#483d36` (`--line`) | `#c5d0df` |

### What is alive

| Role | What it is | Dark Premium | Original |
| --- | --- | --- | --- |
| `--c-live` | What is alive, chosen or comes next: main buttons, the open tab, "You", the way so far | `#efc262` (`--lamp`) | `#ffc83d` (`--gold`) |
| `--c-on-live` | Words on what is alive | `#102019` (`--ink`) | `#0f1f3a` (`--navy`) |
| `--c-live-line` | What is alive, as a thin line or a small mark in a window | `#efc262` (`--lamp`) | `#d99a00` (`--gold-deep`) |
| `--c-ring` | The ring around what works right now | `#efc262` (`--lamp`) | `#ffc83d` (`--gold`) |
| `--c-wire-on` | A wire that is in use | `#efc262` (`--lamp`) | `#ffc83d` (`--gold`) |
| `--c-marker` | A text that is marked with a pen | `#f4d68f` | `#ffd975` |
| `--c-mark-pen` | The pen behind "A web browser" and "An email address" | `#7f5f1e` | `#ffc83d` (`--gold`) |

### Buttons and switches

| Role | What it is | Dark Premium | Original |
| --- | --- | --- | --- |
| `--c-btn-over` | The main button under the pointer | `#f5f0e4` (`--chalk`) | `#0f1f3a` (`--navy`) |
| `--c-btn-over-text` | Words on the main button under the pointer | `#102019` (`--ink`) | `#ffffff` (`--white`) |
| `--c-dark-btn-over` | The main button under the pointer, on dark grounds | `#f5f0e4` (`--chalk`) | `#ffffff` (`--white`) |
| `--c-dark-btn-over-text` | Words on the main button under the pointer, on dark grounds | `#102019` (`--ink`) | `#0f1f3a` (`--navy`) |
| `--c-send` | The round button that sends a message | `#f5f0e4` (`--chalk`) | `#0f1f3a` (`--navy`) |
| `--c-send-text` | The arrow on the round button | `#102019` (`--ink`) | `#ffffff` (`--white`) |
| `--c-send-press` | The round button at the moment when it is pressed | `#efc262` (`--lamp`) | `#d99a00` (`--gold-deep`) |
| `--c-press` | Buttons inside the examples | `#f5f0e4` (`--chalk`) | `#0f1f3a` (`--navy`) |
| `--c-press-text` | Words on the buttons inside the examples | `#102019` (`--ink`) | `#fff` |
| `--c-press-ok` | A button inside the examples when the work is done | `#6bbd96` | `#0b7a57` (`--go`) |
| `--c-switch-on` | A switch that is on | `#3d9e71` (`--jade`) | `#1f9d66` (`--ok`) |
| `--c-switch-off` | A switch that is off | `#6a7872` | `#8493ab` |
| `--c-knob` | The knob of a switch | `#fffdf7` | `#ffffff` (`--white`) |

### Wires and parcels

| Role | What it is | Dark Premium | Original |
| --- | --- | --- | --- |
| `--c-wire` | A wire that waits, on the ground of a part | `#51806c` | `#34507f` (`--edge`) |
| `--c-wire-msg` | The short light that runs through a wire, on the ground of a part | `#fffdf7` | `#fff` |
| `--c-wire-light` | A wire that waits, inside a window | `#5c6e66` | `#b9c7da` |
| `--c-wire-light-on` | A wire that is in use, inside a window | `#efc262` (`--lamp`) | `#d99a00` (`--gold-deep`) |
| `--c-wire-light-msg` | The short light that runs through a wire, inside a window | `#fffdf7` | `#0f1f3a` (`--navy`) |
| `--c-wire-tint` | The wire of the automation in the questions | `#756a5c` | `#9fb0c8` |
| `--c-parcel` | The small label that travels along a wire | `#f5f0e4` (`--chalk`) | `#fff` |
| `--c-parcel-text` | Words on the small label that travels along a wire | `#102019` (`--ink`) | `#0f1f3a` (`--navy`) |
| `--c-parcel-shadow` | Edge and shadow of the small label that travels along a wire | `0 0 0 1px rgba(0, 0, 0, 0.3), 0 10u 22u -12u rgba(0, 0, 0, 0.7)` | `0 0 0 1px rgba(15, 31, 58, 0.12), 0 14u 30u -8u rgba(0, 6, 20, 0.6)` |
| `--c-parcel-dark` | The label with the name of a person, in the questions | `#f5f0e4` (`--chalk`) | `#0f1f3a` (`--navy`) |
| `--c-parcel-dark-text` | Words on the label with the name of a person | `#102019` (`--ink`) | `#fff` |

### Windows

| Role | What it is | Dark Premium | Original |
| --- | --- | --- | --- |
| `--c-win` | The inside of a window | `#171e1b` (`--screen`) | `#fff` |
| `--c-pic-text` | Words in the examples | `#f5f0e4` (`--chalk`) | `#0f1f3a` (`--ink`) |
| `--c-win-soft` | Supporting words in windows and on paper | `#b2beb7` | `#44516a` |
| `--c-win-small` | The small line under a name in a window | `#9faba4` | `#56627a` |
| `--c-win-line` | Thin lines in windows and on paper | `#2f3735` | `#d3dce8` |
| `--c-cap-line` | The line under the title of a window | `#2f3735` | `#e1e7ef` |
| `--c-thin-line` | The line between two rows of a list | `#2f3735` | `#e6ecf4` |
| `--c-list-line` | The line between two parts of a paper | `#2f3735` | `#dfe6ef` |
| `--c-win-shadow` | Edge and shadow of a window | `0 0 0 1px rgba(245, 240, 228, 0.14), 0 10u 22u -12u rgba(0, 0, 0, 0.7)` | `0 0 0 1px rgba(15, 31, 58, 0.1), 0 3u 8u rgba(10, 23, 46, 0.08), 0 30u 60u -18u rgba(10, 23, 46, 0.42)` |
| `--c-win-dark-shadow` | The shadow of windows and paper on dark grounds | `0 0 0 1px rgba(245, 240, 228, 0.14), 0 10u 22u -12u rgba(0, 0, 0, 0.7)` | `0 2u 6u rgba(3, 9, 22, 0.35), 0 34u 70u -14u rgba(3, 9, 22, 0.8)` |
| `--c-win-deep-shadow` | The shadow of the windows on the board of the four weeks | `0 0 0 1px rgba(245, 240, 228, 0.14)` | `0 34u 70u -20u rgba(0, 6, 20, 0.85)` |
| `--c-win-low-shadow` | The shadow of windows and phones in the top of the page, on small screens | `0 0 0 1px rgba(245, 240, 228, 0.14), 0 10u 22u -12u rgba(0, 0, 0, 0.7)` | `0 10u 22u -12u rgba(3, 9, 22, 0.6)` |
| `--c-win-board-shadow` | Edge and shadow of a small window that lies on a board | `0 0 0 1px rgba(245, 240, 228, 0.14), 0 10u 22u -12u rgba(0, 0, 0, 0.7)` | `0 0 0 1px rgba(15, 31, 58, 0.12), 0 4u 10u rgba(10, 23, 46, 0.08), 0 26u 50u -18u rgba(10, 23, 46, 0.36)` |
| `--c-win-bar` | The bar of a browser or a row of tabs | `#242c29` | `#dfe6f0` |
| `--c-canvas` | The board on which steps are joined | `#0f1513` | `#f5f8fc` |
| `--c-canvas-dot` | The dots on the board | `#2f3735` | `#c7d2e1` |

### Steps on a board

| Role | What it is | Dark Premium | Original |
| --- | --- | --- | --- |
| `--c-node` | The tile of a step | `#f5f0e4` (`--chalk`) | `#fff` |
| `--c-node-text` | Words and signs on the tile of a step | `#102019` (`--ink`) | `#0f1f3a` (`--ink`) |
| `--c-node-shadow` | Edge and shadow of the tile of a step | `0 10u 22u -12u rgba(0, 0, 0, 0.7)` | `0 0 0 2u #c3cfde, 0 8u 18u -6u rgba(10, 23, 46, 0.28)` |
| `--c-node-dark-shadow` | Edge and shadow of the tile of a step on dark grounds | `0 10u 22u -12u rgba(0, 0, 0, 0.7)` | `0 0 0 2u #fff, 0 12u 26u -8u rgba(3, 9, 22, 0.7)` |
| `--c-node-ai-shadow` | Edge and shadow of the AI tile in project 4 | `0 10u 22u -12u rgba(0, 0, 0, 0.7)` | `0 0 0 2u var(--navy), 0 18u 34u -10u rgba(10, 23, 46, 0.5)` |
| `--c-node-line` | Edge of a step in the live class and in project 8 | `#f5f0e4` (`--chalk`) | `#c3cfde` |
| `--c-node-shade` | Shadow of a step in the live class and in project 8 | `rgba(0, 0, 0, 0.7)` | `rgba(10, 23, 46, 0.35)` |
| `--c-pill-shadow` | The shadow of a small message on dark grounds | `0 10u 22u -12u rgba(0, 0, 0, 0.7)` | `0 12u 26u -8u rgba(3, 9, 22, 0.7)` |
| `--c-step-shadow` | Edge and shadow of the three steps in the questions | `0 10u 22u -12u rgba(0, 0, 0, 0.7)` | `0 0 0 1px #c3cfde, 0 18u 34u -14u rgba(10, 23, 46, 0.45)` |

### Chats and fields

| Role | What it is | Dark Premium | Original |
| --- | --- | --- | --- |
| `--c-me` | The message of a person | `#235945` | `#0f1f3a` (`--navy`) |
| `--c-me-text` | Words in the message of a person | `#f5f0e4` (`--chalk`) | `#ffffff` (`--white`) |
| `--c-ai` | The message of the AI | `#242c29` | `#e9eff7` |
| `--c-face` | The round sign of an assistant | `#e6ddcb` | `#0f1f3a` (`--ink`) |
| `--c-face-text` | The sign on it | `#102019` (`--ink`) | `#fff` |
| `--c-dots` | The three dots while somebody thinks | `#9faba4` | `#7888a3` |
| `--c-source` | The small label with the source of an answer | `#171e1b` (`--screen`) | `#fff` |
| `--c-source-edge` | Edge of the label with the source of an answer | `#46534e` | `#cbd6e4` |
| `--c-source-icon` | The sign on the label with the source, and the signs in a list of sources | `#6bbd96` | `#0b7a57` (`--go`) |
| `--c-field-line` | The edge of a field | `#46534e` | `#c3cedd` |
| `--c-field-glow` | The light around the field in which somebody writes | `rgba(239, 194, 98, 0.36)` | `rgba(255, 200, 61, 0.35)` |
| `--c-cursor` | The cursor | `#efc262` (`--lamp`) | `#d99a00` (`--gold-deep`) |
| `--c-hint` | The pale words in an empty field | `#9faba4` | `#66728a` |

### Sheets, paper and calendars

| Role | What it is | Dark Premium | Original |
| --- | --- | --- | --- |
| `--c-sheet-line` | The lines of a sheet | `#2f3735` | `#dbe3ed` |
| `--c-sheet-head` | The numbers and the first row of a sheet | `#242c29` | `#f2f6fa` |
| `--c-sheet-head-text` | The numbers of the rows in a sheet | `#9faba4` | `#566279` |
| `--c-sheet-new` | The newest row | `#43361b` | `#fff0c4` |
| `--c-sheet-flash` | The short light when a row arrives | `#7f5f1e` | `#ffc83d` (`--gold`) |
| `--c-sheet-match` | The rows that the assistant marks in the third example | `#43361b` | `#ffe7a0` |
| `--c-match-dot` | The dot in front of the marked rows | `#6bbd96` | `#1f9d66` (`--ok`) |
| `--c-paper` | A sheet of paper | `#f4ead7` (`--paper`) | `#fff` |
| `--c-paper-shadow` | Edge and shadow of a sheet of paper | `0 2u 5u rgba(0, 0, 0, 0.3), 0 10u 22u -12u rgba(0, 0, 0, 0.7)` | `0 0 0 1px rgba(15, 31, 58, 0.1), 0 3u 8u rgba(10, 23, 46, 0.1), 0 30u 60u -18u rgba(10, 23, 46, 0.42)` |
| `--c-paper-small` | Small words at the top of a page | `#5f5749` | `#56627a` |
| `--c-paper-rule` | The line under the small words at the top of a page | `#d8ceba` | `#dfe5ed` |
| `--c-paper-line` | Lines that stand for text | `#d8ceba` | `#d5deea` |
| `--c-paper-read` | The page that is read right now | `#efc262` (`--lamp`) | `#ffc83d` (`--gold`) |
| `--c-paper-read-line` | The lines on the page that is read right now | `#a97e33` | `#e0a912` |

### Good, waiting, wrong

| Role | What it is | Dark Premium | Original |
| --- | --- | --- | --- |
| `--c-tick` | The round sign "done" | `#3d9e71` (`--jade`) | `#1f9d66` (`--ok`) |
| `--c-tick-edge` | The edge around the round sign "done" | `#171e1b` (`--screen`) | `#fff` |
| `--c-good` | The label "done" or "sent" | `#1a4736` | `#dcf3e6` |
| `--c-good-text` | Words on the label "done" or "sent" | `#9ce8bf` | `#0b6645` |
| `--c-done` | The round sign in a list of finished steps | `#1a4736` | `#d8f0e3` |
| `--c-done-text` | The tick in the list of finished steps | `#9ce8bf` | `#0b6b4a` |
| `--c-wait` | The label "please check" | `#4e3f1f` | `#fff0c4` |
| `--c-wait-text` | Words on the label "please check" | `#f4d68f` | `#6b4a00` |
| `--c-bad` | What does not work, and the sign "live" | `#e57157` (`--coral`) | `#d9452b` |
| `--c-bad-text` | The "!" on the sign for what does not work | `#102019` (`--ink`) | `#fff` |

### Tools

| Role | What it is | Dark Premium | Original |
| --- | --- | --- | --- |
| `--c-tile` | The tile under a logo | `#f5f0e4` (`--chalk`) | `#fff` |
| `--c-tile-text` | Signs on a tile that are not logos | `#102019` (`--ink`) | `#0f1f3a` (`--navy`) |
| `--c-tile-shadow` | Edge and shadow of the tile under a logo | `0 10u 22u -12u rgba(0, 0, 0, 0.7)` | `0 0 0 1px #cdd8e6, 0 8u 18u -8u rgba(10, 23, 46, 0.4)` |
| `--c-tile-shade` | The shadow of the tile that works right now | `rgba(0, 0, 0, 0.7)` | `rgba(10, 23, 46, 0.5)` |
| `--c-place-line` | The empty places before the logos land | `#295342` | `#c3cfde` |
| `--c-tell-soft` | The sentences under the tools that wait for their turn | `#9faba4` | `#5f6c84` |
| `--c-tip-shadow` | The shadow of the note about a tool | `0 12px 28px -12px rgba(0, 0, 0, 0.7)` | `0 26px 50px -16px rgba(10, 23, 46, 0.55)` |

### Top of the page

| Role | What it is | Dark Premium | Original |
| --- | --- | --- | --- |
| `--c-board-dot` | The dots of the wall | `#295342` | `#2a4371` |
| `--c-ghost` | The large quiet windows in the wall | `#1a4736` | `#172a4d` |
| `--c-ghost-line` | The lines in the large quiet windows of the wall | `#224d3d` | `#1e345e` |
| `--c-paper-under` | The first sheet under a page | `#d8ceba` | `#dfe7f1` |
| `--c-paper-under-2` | The second sheet under a page | `#bcaf99` | `#c3cfdf` |
| `--c-paper-head-line` | The line under the name of a paper | `#d8ceba` | `#d5dde8` |
| `--c-scan` | The light that runs over a page while it is read | `rgba(239, 194, 98, 0.36)` | `rgba(255, 200, 61, 0.32)` |
| `--c-scan-line` | The lower edge of the light that runs over a page | `#a97e33` | `#d99a00` (`--gold-deep`) |
| `--c-phone-hero` | The phone in the third example | `#030806` (`--midnight`) | `#050c1b` |
| `--c-phone-hero-shadow` | Edge and shadow of the phone in the third example | `0 0 0 2u #46534e, 0 10u 22u -12u rgba(0, 0, 0, 0.7)` | `0 0 0 2u #40587f, 0 34u 70u -14u rgba(3, 9, 22, 0.8)` |
| `--c-tele-hero` | The ground of the chat in the third example | `#0e1621` | `#cfdfec` |
| `--c-tele-hero-small` | Small words in the chat of the third example | `#9faba4` | `#5b6b82` |
| `--c-tele-hero-me` | The message of the person in the chat of the third example | `#2b5278` | `#d9f7c0` |
| `--c-site-hero-bar` | The bar of the browser in the fourth example | `#242c29` | `#e6ecf4` |
| `--c-site-hero-dot` | The dots in the bar of the browser in the fourth example | `#46534e` | `#b5c0d0` |
| `--c-site-hero-top` | The top of the website in the fourth example | `#cdebdb` | `#bfe8d1` |
| `--c-bone` | The empty parts of a website that is still made | `#cdebdb` | `#e3e9f1` |
| `--c-address` | The field for the address in a browser | `#0f1513` | `#fff` |
| `--c-address-text` | The address in the fourth example | `#f5f0e4` (`--chalk`) | `#0f1f3a` (`--ink`) |
| `--c-address-soft` | The address in project 7 | `#b2beb7` | `#3f4d66` |
| `--c-online` | The button when the website is online | `#6bbd96` | `#0b7a57` (`--go`) |
| `--c-online-text` | Words on the publish button | `#102019` (`--ink`) | `#fff` |

### Start from zero

| Role | What it is | Dark Premium | Original |
| --- | --- | --- | --- |
| `--c-crossed` | The words that are crossed out | `#6a7872` | `color-mix(in srgb, var(--ink) 46%, white)` |
| `--c-cross-line` | The line through the words that are crossed out | `#e57157` (`--coral`) | `#ee6546` (`--coral`) |
| `--c-task` | The five tasks on Day 1 | `#f4d68f` | `color-mix(in srgb, var(--gold) 72%, white)` |
| `--c-task-over` | A task under the pointer | `#f5f0e4` (`--chalk`) | `#ffffff` (`--white`) |
| `--c-task-on` | The task that runs | `#102019` (`--ink`) | `#0f1f3a` (`--navy`) |
| `--c-task-on-text` | Words on the task that runs | `#f5f0e4` (`--chalk`) | `#ffffff` (`--white`) |
| `--c-task-line` | The quiet part of the line that shows the time | `#295342` | `#2d4a80` |
| `--c-bright-shade-1` | The near shadow of the window on the bright block | `rgba(0, 0, 0, 0.3)` | `rgba(80, 52, 0, 0.12)` |
| `--c-bright-shade-2` | The far shadow of the window on the bright block | `rgba(50, 30, 0, 0.6)` | `rgba(80, 52, 0, 0.5)` |

### Projects

| Role | What it is | Dark Premium | Original |
| --- | --- | --- | --- |
| `--c-tag` | The label "Project 1" on quiet grounds | `#e6ddcb` | `#0f1f3a` (`--navy`) |
| `--c-tag-text` | Words on the label "Project 1" | `#102019` (`--ink`) | `#ffffff` (`--white`) |
| `--c-panel` | The note "What you make and learn" | `#171e1b` (`--screen`) | `#ffffff` (`--white`) |
| `--c-panel-text` | Words in the note "What you make and learn" | `#f5f0e4` (`--chalk`) | `#0f1f3a` (`--ink`) |
| `--c-panel-top` | The top of the note "What you make and learn" | `#0a3225` (`--board`) | `#0f1f3a` (`--navy`) |
| `--c-panel-top-text` | Words in the top of the note | `#f5f0e4` (`--chalk`) | `#ffffff` (`--white`) |
| `--c-panel-top-over` | The round button "close" under the pointer | `#1a4736` | `#1a2f55` (`--rise`) |
| `--c-panel-over` | The buttons "back" and "next" in the note, under the pointer or pressed | `#242c29` | `#e9eef6` (`--paper`) |
| `--c-backdrop-none` | The page behind the note, before it opens | `rgba(0, 0, 0, 0)` | `rgba(8, 17, 34, 0)` |
| `--c-backdrop` | The page behind the note, when it is open | `rgba(0, 0, 0, 0.7)` | `rgba(8, 17, 34, 0.62)` |

### Project 1

| Role | What it is | Dark Premium | Original |
| --- | --- | --- | --- |
| `--c-tray` | The line "every task has its tool" | `#0f1513` | `#e6edf6` |
| `--c-tray-shade` | The inner edge of the line "every task has its tool" | `rgba(0, 0, 0, 0.7)` | `rgba(15, 31, 58, 0.16)` |
| `--c-tray-text` | Words in the line "every task has its tool" | `#9ce8bf` | `#0b5c42` |
| `--c-tile-small-shadow` | Edge and shadow of the small logo tiles | `0 3u 6u rgba(0, 0, 0, 0.3)` | `0 0 0 1px #cfd9e6, 0 3u 6u rgba(15, 31, 58, 0.12)` |
| `--c-sent-shade` | The shadow of the label "you checked it" | `rgba(0, 0, 0, 0.7)` | `rgba(10, 23, 46, 0.25)` |
| `--c-photo` | The ground of the large plant picture | `#cdebdb` | `#dfeadf` |
| `--c-photo-warm` | The warm ground of a plant picture | `#f4d68f` | `#f6d9a6` |
| `--c-photo-cool` | The cool ground of a plant picture | `#bcd5e8` | `#bfd9ea` |
| `--c-photo-rose` | The rose ground of a plant picture | `#f6b5a2` | `#f3c3b5` |

### Project 2

| Role | What it is | Dark Premium | Original |
| --- | --- | --- | --- |
| `--c-label` | The pen under the names of the four parts | `#7f5f1e` | `#ffc83d` (`--gold`) |
| `--c-card-text` | Words on the two answers | `#102019` (`--ink`) | `#0f1f3a` (`--ink`) |
| `--c-card-weak` | The weak answer | `#b2aea0` | `#b7c5db` |
| `--c-card-weak-tag` | The words "Could be for any shop" | `#a5341a` | `#b63a1c` |
| `--c-card-good` | The good answer | `#cdebdb` | `#cdebdb` |
| `--c-card-good-tag` | The words "Made for your customers" | `#0b5f42` | `#0b6645` |
| `--c-card-tag` | The label on both answers | `#fffdf7` | `#fff` |
| `--c-index-1` | The cards of the library, first kind | `#f5f0e4` (`--chalk`) | `#fff` |
| `--c-index-2` | The cards of the library, second kind | `#d8ceba` | `#dbe5f2` |
| `--c-index-3` | The cards of the library, third kind | `#bcaf99` | `#b7c5db` |
| `--c-index-edge` | The thin edge between two cards | `rgba(0, 0, 0, 0.3)` | `rgba(15, 31, 58, 0.24)` |

### Project 3

| Role | What it is | Dark Premium | Original |
| --- | --- | --- | --- |
| `--c-cowork-me` | The message of the person to Claude | `#352a23` | `#ece8df` |
| `--c-row-read` | The file that is read right now | `#43361b` | `#fff0c4` |
| `--c-note` | The note "How we sound" | `#f4d68f` | `#ffe7a3` |
| `--c-breakfast` | The ground of the breakfast picture | `#eabb5c` | `#ffc83d` |
| `--c-post-1` | The first post | `#235945` | `#0f1f3a` (`--navy`) |
| `--c-post-1-text` | Words on the first post | `#f5f0e4` (`--chalk`) | `#fff` |
| `--c-post-2` | The second post | `#f19379` | `#f7846a` |
| `--c-post-3` | The third post | `#cdebdb` | `#cdebdb` |
| `--c-post-text` | Words on the second and third post | `#102019` (`--ink`) | `#0f1f3a` |
| `--c-post-shadow` | The shadow of the posts | `0 10u 22u -12u rgba(0, 0, 0, 0.7)` | `0 18u 34u -12u rgba(10, 23, 46, 0.4)` |

### Project 4

| Role | What it is | Dark Premium | Original |
| --- | --- | --- | --- |
| `--c-low-text` | The word "low" | `#b2beb7` | `#4d5c76` |
| `--c-medium-text` | The word "medium" | `#f4d68f` | `#7a5600` |
| `--c-high-text` | The word "high" | `#f19379` | `#b63a1c` |
| `--c-low` | The label "low" | `#2f3735` | `#e3eaf4` |
| `--c-medium` | The label "medium" | `#4e3f1f` | `#ffedb8` |
| `--c-high` | The label "high" | `#643227` | `#ffd9cd` |
| `--c-high-tag-text` | The word on the label "high" | `#f6b5a2` | `#8f2a10` |
| `--c-hour` | The hours of the day | `#9faba4` | `#5a6880` |
| `--c-event` | The call in the calendar | `#2f6fe4` | `#2f6fe4` |
| `--c-event-text` | Words of the call in the calendar | `#fff` | `#fff` |
| `--c-alert-shadow` | The edge and shadow of the message to the team | `0 0 0 3u var(--lamp), 0 10u 22u -12u rgba(0, 0, 0, 0.7)` | `0 0 0 3u var(--gold), 0 24u 50u -14u rgba(10, 23, 46, 0.5)` |

### Project 6

| Role | What it is | Dark Premium | Original |
| --- | --- | --- | --- |
| `--c-phone` | A phone | `#030806` (`--midnight`) | `#0b1322` |
| `--c-phone-shadow` | Edge and shadow of the phone in project 6 | `0 0 0 2u #46534e, 0 10u 22u -12u rgba(0, 0, 0, 0.7)` | `0 0 0 1.5u #3b4a66, 0 40u 70u -20u rgba(9, 18, 36, 0.6)` |
| `--c-phone-small-shadow` | Edge and shadow of the phone in project 6, on phones | `0 0 0 1px rgba(245, 240, 228, 0.14), 0 10u 22u -12u rgba(0, 0, 0, 0.7)` | `0 0 0 1px rgba(15, 31, 58, 0.1), 0 30u 50u -20u rgba(15, 31, 58, 0.45)` |
| `--c-tele` | The ground of a Telegram chat | `#0e1621` | `#cbdceb` |
| `--c-tele-bar` | The top and the bottom of a Telegram chat | `#17212b` | `#fff` |
| `--c-tele-day` | The label with the time in a Telegram chat | `rgba(245, 240, 228, 0.14)` | `rgba(15, 31, 58, 0.13)` |
| `--c-tele-ai` | The message of the assistant in Telegram | `#202b36` | `#fff` |
| `--c-tele-me` | The message of the person in Telegram | `#2b5278` | `#d9f7be` |
| `--c-tele-text` | Words in the message of the person in Telegram | `#f5f0e4` (`--chalk`) | `#0f1f3a` (`--navy`) |
| `--c-tele-field` | The edge of the field in Telegram | `#46534e` | `#c9d5e3` |
| `--c-tele-blue` | The blue of Telegram: the cursor and the round button | `#2391cc` | `#2a9fd8` |

### Project 7

| Role | What it is | Dark Premium | Original |
| --- | --- | --- | --- |
| `--c-site-text` | Words on the website of the plant shop | `#1a4736` | `#12372c` |
| `--c-site-ground` | The ground of the website of the plant shop | `#cdebdb` | `#cdebdb` |
| `--c-site` | The plain parts of the website of the plant shop | `#f5f0e4` (`--chalk`) | `#fff` |
| `--c-site-line` | The edge of the cards on the website of the plant shop | `#cdebdb` | `#cfe0d6` |
| `--c-site-btn` | The button on the website of the plant shop | `#1a4736` | `#12372c` |
| `--c-site-btn-text` | Words on the button of the website | `#fff` | `#fff` |
| `--c-site-dot` | The dots in the bar of the browser | `#46534e` | `#b3bfd0` |
| `--c-photo-green` | The ground of the lily | `#cdebdb` | `#cfe6d6` |
| `--c-photo-site` | The ground of the large plant | `#a9d9bd` | `#a9d9bd` |
| `--c-phone-site-shadow` | Edge and shadow of the phone in project 7 | `0 0 0 2u #46534e, 0 10u 22u -12u rgba(0, 0, 0, 0.7)` | `0 0 0 1.5u #3b4a66, 0 30u 60u -16u rgba(9, 18, 36, 0.7)` |

### Project 8

| Role | What it is | Dark Premium | Original |
| --- | --- | --- | --- |
| `--c-call` | The video call | `#07120e` (`--night`) | `#0f1f3a` (`--navy`) |
| `--c-call-shadow` | The shadow of the video call | `0 30u 60u -24u rgba(50, 30, 0, 0.6)` | `0 40u 80u -24u rgba(80, 52, 0, 0.6)` |
| `--c-call-person` | A person in the call | `#1a4736` | `#1a2f55` (`--rise`) |
| `--c-idea` | The four ideas to choose from | `#2f3735` | `#e6edf6` |
| `--c-person-2` | The round sign of Omar | `#a9d9bd` | `#9fd8b9` |
| `--c-person-3` | The round sign of Bilal | `#bcd5e8` | `#b9d0ee` |
| `--c-person-4` | The round sign of Sara | `#f6b5a2` | `#f6b5a2` |
| `--c-person-you` | The round sign of "You" | `#fffdf7` | `#ffffff` |

### The four weeks

| Role | What it is | Dark Premium | Original |
| --- | --- | --- | --- |
| `--c-mind` | The AI | `#f5f0e4` (`--chalk`) | `#fff` |
| `--c-mind-shadow` | The shadow of the AI | `0 12u 34u -12u #000` | `0 24u 60u -10u rgba(0, 6, 20, 0.9)` |
| `--c-say` | Answers and instructions that lie on the dark ground | `#242c29` | `#fff` |
| `--c-say-shadow` | The shadow of an answer | `0 0 0 1px rgba(245, 240, 228, 0.14)` | `0 30u 70u -20u rgba(0, 6, 20, 0.8)` |
| `--c-say-text` | Words on answers and instructions | `#f5f0e4` (`--chalk`) | `#0f1f3a` (`--navy`) |
| `--c-say-soft` | Small words on the instructions | `#b2beb7` | `#44516a` |
| `--c-card-sky` | The ground of the birthday card | `#f4d68f` | `#ffe08a` |
| `--c-card-hill` | The hill on the birthday card | `#eabb5c` | `#ffd04f` |
| `--c-paper-note` | The tips in the plan for Rome | `#0b5f42` | `#0b7a57` (`--go`) |
| `--c-paper-dot` | A time in the plan that is not known yet | `#bcaf99` | `#b9c7da` |
| `--c-date` | A marked day in a calendar | `#2f6fe4` | `#2f6fe0` |
| `--c-date-text` | The number of a marked day in a calendar | `#fff` | `#fff` |
| `--c-journey-dot` | The dots in the bar of the browser | `#46534e` | `#a9b7cb` |
| `--c-help-shadow` | The shadow of the chat on the website | `0 10u 22u -12u rgba(0, 0, 0, 0.7)` | `0 10u 26u -6u rgba(10, 40, 70, 0.45)` |
| `--c-help-ai` | The answer in the chat on the website, on phones | `#242c29` | `#fff` |
| `--c-journey-tele-me` | The message of the person in Telegram | `#2b5278` | `#d9f6c1` |
| `--c-journey-paper-line` | Lines on the three documents | `#d8ceba` | `#ccd7e5` |
| `--c-journey-paper-read-line` | Lines on a document while it is read | `#a97e33` | `#a87400` |

### The learning day

| Role | What it is | Dark Premium | Original |
| --- | --- | --- | --- |
| `--c-wall` | The wall of the house | `#503428` | `#2d4f86` |
| `--c-wall-brick` | The bricks of the wall | `#69483a` | `#3b619d` |
| `--c-street-floor` | The pavement | `#281d18` (`--desk`) | `#182c50` |
| `--c-step` | The step in front of the door | `#d8ceba` | `#d5deea` |
| `--c-frame` | The frames of the window and the door | `#f4ead7` (`--paper`) | `#e9eef6` |
| `--c-pane` | The dark window | `#07120e` (`--night`) | `#14264a` |
| `--c-pane-lit` | The window with light | `#ffd98a` | `#ffd66e` |
| `--c-cat` | The cat | `#07120e` (`--night`) | `#14264a` |
| `--c-sill` | The board under the window, and the lamp | `#bcaf99` | `#c3cfde` |
| `--c-lamp-ray` | The light of the lamp | `#ffe2a8` | `#ffe7a8` |
| `--c-bell-plate` | The plate of the bell | `#f4ead7` (`--paper`) | `#e9eef6` |
| `--c-bell` | The bell before somebody rings | `#e57157` (`--coral`) | `#ee6546` |
| `--c-sleeve` | The sleeve of the hand | `#3d9e71` (`--jade`) | `#ee6546` |
| `--c-skin` | The hand | `#f0c39c` | `#f7cda9` |
| `--c-wall-wire` | A wire on the wall that waits | `#756a5c` | `#46689f` |
| `--c-door` | The door | `#1a4736` | `#b5452c` |
| `--c-door-line` | The edges on the door | `#2a654c` | `#cf5a3e` |
| `--c-door-number` | The number on the door | `#ffe2a8` | `#ffe2a8` |
| `--c-lamp-light` | The light in the small window of the door | `#ffd98a` | `#ffd66e` |
| `--c-peek-2` | The second person behind the door | `#a9d9bd` | `#9ed8bb` |
| `--c-peek-3` | The third person behind the door | `#f6b5a2` | `#f5b1a0` |
| `--c-subtitle` | The ground of the subtitles | `#030806` (`--midnight`) | `rgba(8, 17, 34, 0.9)` |
| `--c-play-track` | The line that shows the time of the lesson | `rgba(0, 0, 0, 0.7)` | `rgba(8, 17, 34, 0.6)` |
| `--c-play-bar` | The part of the lesson that is over | `#e57157` (`--coral`) | `#ee6546` (`--coral`) |
| `--c-screen-shadow` | The shadow of the lesson | `0 0 0 1px rgba(245, 240, 228, 0.14), 0 10u 22u -12u rgba(0, 0, 0, 0.7)` | `0 40u 90u -30u rgba(10, 23, 46, 0.6)` |
| `--c-pick-shadow` | Edge and shadow of a small window that opens in the class | `0 0 0 1px #5c6e66, 0 10u 22u -12u rgba(0, 0, 0, 0.7)` | `0 0 0 1px #cbd6e4, 0 26u 50u -14u rgba(10, 23, 46, 0.5)` |
| `--c-pick-line` | The field in the small window of the class | `#5c6e66` | `#aebcd0` |
| `--c-pick-hint` | The pale words in this field | `#9faba4` | `#5b6880` |
| `--c-class-msg` | A message in the chat of the class | `#242c29` | `#eaf0f8` |
| `--c-class-teacher` | The message of the teacher | `#4e3f1f` | `#ffedb8` |

### Syllabus

| Role | What it is | Dark Premium | Original |
| --- | --- | --- | --- |
| `--c-calendar-shadow` | The sheets under the calendar, and its shadow | `0 5px 0 -1px #d8ceba, 0 9px 0 -2px #bcaf99, 0 22px 30px -22px #000` | `0 5px 0 -1px #d5dfeb, 0 9px 0 -2px #c3cfde, 0 40px 60px -28px rgba(10, 23, 46, 0.6)` |
| `--c-strip` | The strip at the top of the calendar | `#0a3225` (`--board`) | `#0f1f3a` (`--navy`) |
| `--c-strip-text` | The week on the strip of the calendar | `#f5f0e4` (`--chalk`) | `#fff` |
| `--c-strip-day` | The day on the strip of the calendar | `#efc262` (`--lamp`) | `#ffc83d` (`--gold`) |
| `--c-calendar-tile` | The tiles under the logos | `#fffdf7` | `#edf2f8` |
| `--c-calendar-line` | The line above "You make" | `#d8ceba` | `#d3dce8` |
| `--c-won` | The small square with the number of a finished project | `#102019` (`--ink`) | `#0f1f3a` (`--navy`) |
| `--c-won-text` | The number in it | `#f5f0e4` (`--chalk`) | `#fff` |
| `--c-binding-1` | The rings of the calendar, left side | `#6a7872` | `#8596b1` |
| `--c-binding-2` | The rings of the calendar, middle | `#f5f0e4` (`--chalk`) | `#e6ecf5` |
| `--c-binding-3` | The rings of the calendar, right side | `#6a7872` | `#7486a3` |
| `--c-week` | A week that is closed | `#352a23` | `#fff` |
| `--c-week-no` | The square with the number of a closed week | `#07120e` (`--night`) | `#0f1f3a` (`--navy`) |
| `--c-week-no-text` | The number of a closed week | `#efc262` (`--lamp`) | `#ffc83d` (`--gold`) |
| `--c-week-on` | A week that is open | `#0a3225` (`--board`) | `#0f1f3a` (`--navy`) |
| `--c-week-on-text` | Words of a week that is open | `#f5f0e4` (`--chalk`) | `#fff` |
| `--c-days` | The ground under the days of an open week | `#171e1b` (`--screen`) | `#fff` |
| `--c-days-text` | Words of the days | `#f5f0e4` (`--chalk`) | `#0f1f3a` (`--ink`) |
| `--c-days-line` | The lines between the days | `#2f3735` | `#d3dce8` |

### The street

| Role | What it is | Dark Premium | Original |
| --- | --- | --- | --- |
| `--c-house` | A house without light | `#224d3d` | `#1a2f55` (`--rise`) |
| `--c-sign` | The sign of a house without light | `#295342` | `#223a66` |
| `--c-house-lit` | A house with light | `#f4ead7` (`--paper`) | `#fff` |
| `--c-house-lit-2` | The second house, which is a page of a library | `#f5f0e4` (`--chalk`) | `#f4f7fb` |
| `--c-house-text` | Words in the houses | `#102019` (`--ink`) | `#0f1f3a` (`--ink`) |
| `--c-sign-lit` | The sign of a house with light | `#d8ceba` | `#dfe6f0` |
| `--c-sign-own` | The sign of the last house | `#235945` | `#0b7a57` (`--go`) |
| `--c-sign-own-text` | Words on the sign of the last house | `#fffdf7` | `#fff` |
| `--c-house-line` | Lines that stand for text in the houses | `#d8ceba` | `#d6e0ec` |
| `--c-house-ink` | Dark parts: a title, a question, the cursor of the last house | `#1a4736` | `#0f1f3a` (`--navy`) |
| `--c-house-ink-text` | Words on the dark parts of a house | `#f5f0e4` (`--chalk`) | `#fff` |
| `--c-house-canvas` | The board in the fourth house | `#f5f0e4` (`--chalk`) | `#f5f8fc` |
| `--c-house-canvas-dot` | The dots on the board in the fourth house | `#d8ceba` | `#c7d2e1` |
| `--c-house-node-line` | Edge of a step in the fourth house | `#d8ceba` | `#c3cfde` |
| `--c-house-node-shade` | Shadow of a step in the fourth house | `rgba(0, 0, 0, 0.3)` | `rgba(10, 23, 46, 0.3)` |
| `--c-house-say` | An answer in the fifth house | `#d8ceba` | `#e3ebf5` |
| `--c-house-source` | The source of the answer in the fifth house | `#0b5f42` | `#096749` |
| `--c-house-tele` | The chat in the sixth house | `#bcd5e8` | `#cbdceb` |
| `--c-house-tele-me` | The message of the person in the sixth house | `#d9f7be` | `#d9f7be` |
| `--c-house-dots` | The three dots in the sixth house | `#6a7872` | `#7888a3` |
| `--c-house-online` | The word "online" on the seventh house | `#0b5f42` | `#0b7a57` (`--go`) |
| `--c-house-address` | The address on the seventh house | `#d8ceba` | `#e6ecf4` |
| `--c-photo-shop` | Ground of the plant picture on the seventh house, green | `#a9d9bd` | `#b5dfc8` |
| `--c-photo-warm-2` | Ground of the plant picture on the seventh house, warm | `#f4d68f` | `#f7dfae` |
| `--c-photo-cool-2` | Ground of the plant picture on the seventh house, cool | `#bcd5e8` | `#bcd8ec` |
| `--c-house-own` | The last house: your own idea | `#efc262` (`--lamp`) | `#ffc83d` (`--gold`) |
| `--c-house-own-line` | The lines of the plan on the last house | `#a97e33` | `#b27f00` |
