# The original colour palette of the NeuralVarsity website

This file keeps the colours of the website exactly as they were before the Dark Premium theme. It is a reference. Please don't change it, also when the website gets new colours.

| | |
| --- | --- |
| Name of this look | `original` |
| Git commit | `1296f3d159d132b3187dd2a5059177586f05c15e` |
| Branch and date | `main`, 29 December 2026 |
| In one sentence | White, pale blue and navy grounds that take turns, navy text, and one gold for everything that is alive or comes next. |

All line numbers in this file belong to the commit above.

**What is in this file:** [Restore the original look](#restore-the-original-look), [Base colours](#base-colours), [Values that change with their surroundings](#values-that-change-with-their-surroundings), [Grounds, from top to bottom](#grounds-from-top-to-bottom), [Text](#text), [Buttons and links](#buttons-and-links), [Lines, focus and selection](#lines-focus-and-selection), [Shadows and see-through colours](#shadows-and-see-through-colours), [Wires and circuits](#wires-and-circuits), [Good, waiting, wrong](#good-waiting-wrong), [Colours in movement](#colours-in-movement), [Drawings](#drawings), [Scripts](#scripts), [Browser](#browser), [Print, PDF and link picture](#print-pdf-and-link-picture), [Brand files](#brand-files), [Every colour, file by file](#every-colour-file-by-file)

## Restore the original look

There are three ways. The first one is the normal one, and it takes one minute.

**1. With the setting.** Together with its new colours, the website gets a second theme and one setting that decides which theme is active. Open `src/theme.config.ts` and set `activeTheme` to `'original'`. Then build the website again:

```bash
npm run build
```

The original theme is in `src/themes/original.css`. Its values are the values of this file. Nothing else has to be changed.

The picture that people see when they share a link shows the top of the page. To make it again in the original colours too, run this afterwards (it needs Playwright, see `README.md`):

```bash
npm run files
```

**2. With Git.** This gives you the whole website as it was on that day, in its own branch:

```bash
git switch -c original-look 1296f3d159d132b3187dd2a5059177586f05c15e
```

To see one old file without changing anything:

```bash
git show 1296f3d159d132b3187dd2a5059177586f05c15e:src/styles/global.css
```

**3. By hand.** Take the values from the tables below. The last part of this file names every single place.

## Base colours

They are in `src/styles/global.css`, in `:root`. Everything else is built around them.

| Variable | Value | What it is for |
| --- | --- | --- |
| `--navy` | `#0f1f3a` | The main dark ground. Also labels, messages and chosen buttons on light grounds, and text on gold. |
| `--deep` | `#0a172e` | The darkest ground: the four weeks and the footer |
| `--rise` | `#1a2f55` | Quiet surfaces that lie on navy: tools of the agent, people in the call, houses without light |
| `--edge` | `#34507f` | Lines, frames and waiting wires on dark grounds |
| `--steel` | `#b7c5db` | Supporting text on dark grounds |
| `--ink` | `#0f1f3a` | Text on light grounds. The same value as `--navy`, but a different job. |
| `--soft` | `#44516a` | Supporting text on light grounds |
| `--line` | `#d3dce8` | Lines on light grounds |
| `--paper` | `#e9eef6` | The pale blue ground |
| `--white` | `#ffffff` | The ground of the page, and text on dark grounds |
| `--gold` | `#ffc83d` | What is alive, chosen or comes next. Never decoration. |
| `--gold-deep` | `#d99a00` | The same meaning, where it is a thin line or a small mark on a light surface |
| `--ok` | `#1f9d66` | Done: ticks and switches |
| `--go` | `#0b7a57` | A finished button, "Online", sources, and the keyboard frame on light grounds |
| `--coral` | `#ee6546` | The line through "An IT background", and the red progress line of the recorded lesson |

How well the most important pairs can be read (4.5 is needed for normal text, 3 for large text):

| Pair | Contrast | Pair | Contrast |
| --- | --- | --- | --- |
| Ink on white | 16.4 | White on navy | 16.4 |
| Ink on paper | 14.1 | Steel on navy | 9.4 |
| Soft on white | 8.0 | Steel on deep | 10.2 |
| Soft on paper | 6.9 | Gold on navy | 10.6 |
| Navy on gold | 10.6 | White on go | 5.3 |
| Supporting text `#3d3210` on gold | 8.2 | Hint `#66728a` on white | 4.8 |

## Values that change with their surroundings

These variables mean the same thing everywhere, but their colour depends on what is around them.

| Variable | Meaning | Where | Value |
| --- | --- | --- | --- |
| `--soft` | Supporting text | Everywhere, if nothing else is said | `#44516a` |
| | | `.dark` | `#b7c5db` (`--steel`) |
| | | Windows, paper, small messages, phones | `#44516a` |
| | | Project 8, on gold | `#3d3210` |
| | | The title of an open week | `#b7c5db` (`--steel`) |
| | | The shared screen in project 8 | `#44516a` |
| | | On paper (print) | `#44516a` |
| `--line` | Dividing lines | Everywhere, if nothing else is said | `#d3dce8` |
| | | `.dark` | `#34507f` (`--edge`) |
| | | Windows, paper, small messages, phones, the days of the syllabus | `#d3dce8` |
| | | The ground of the syllabus | `#c5d0df` |
| `--wire` | A wire that waits | If it is not set | `#34507f` (`--edge`) |
| | | Projects 4 and 8, on light boards | `#b9c7da` |
| `--msg` | The light in a wire | If it is not set | `#fff` |
| | | Project 4 | `#0f1f3a` (`--navy`) |
| `--mark` | Text that is marked | If it is not set | `#ffd975` |
| `--caret` | The cursor | If it is not set | the colour of the text |
| | | Fields | `#d99a00` (`--gold-deep`) |
| | | Telegram | `#2a9fd8` |
| | | The last house of the street | `#0f1f3a` (`--navy`) |
| `--on`, `--over`, `--over-text` | The main button | see "Buttons and links" | |

## Grounds, from top to bottom

Neighbours never have the same ground.

| Part of the page | Ground | Headings | Supporting text | Lines |
| --- | --- | --- | --- | --- |
| Header and menu | `#0f1f3a` navy | `#ffffff` | `#b7c5db` | `#34507f` |
| Top of the page | `#0f1f3a` navy, with dots `#2a4371` | `#ffffff` | `#b7c5db` | `#34507f` |
| You can start from zero | `#ffffff` white | `#0f1f3a` | `#44516a` | |
| This is Day 1 | `#ffc83d` gold block, chat window `#ffffff` | `#0f1f3a` | `#0f1f3a` | |
| What you will build | `#ffffff` white | `#0f1f3a` | `#44516a` | `#d3dce8` |
| Projects 1, 3, 5, 7 | `#e9eef6` paper | `#0f1f3a` | `#44516a` | `#d3dce8` |
| Projects 2, 4, 6 | `#0f1f3a` navy | `#ffffff` | `#b7c5db` | `#34507f` |
| Project 8 | `#ffc83d` gold | `#0f1f3a` | `#3d3210` | |
| The note "What you make and learn" | `#ffffff`, top `#0f1f3a`, the page behind it `rgba(8, 17, 34, 0.62)` | `#0f1f3a` | `#44516a` | `#d3dce8` |
| From beginner to builder in four weeks | `#0a172e` deep | `#ffffff` | `#b7c5db` | `#34507f` |
| Every learning day has two parts | `#e9eef6` paper, the lesson `#2d4f86` | `#0f1f3a` | `#44516a` | |
| The live class | `#0f1f3a` navy | `#ffffff` | `#b7c5db` | |
| You learn which tool does which job | `#ffffff` white, channel and stage `#0f1f3a` | `#0f1f3a` | `#44516a` | `#d3dce8` |
| All 24 days, one by one | `#e9eef6` paper | `#0f1f3a` | `#44516a` | `#c5d0df` |
| Calendar | `#ffffff`, strip `#0f1f3a` | `#0f1f3a` | `#44516a` | `#d3dce8` |
| A closed week | `#ffffff` | `#0f1f3a`, number gold on navy | `#44516a` | |
| An open week | `#0f1f3a`, its days `#ffffff` | `#ffffff`, number navy on gold | `#b7c5db`, for the days `#44516a` | `#d3dce8` |
| Questions before you join | `#ffffff` white | `#0f1f3a` | `#44516a` | `#d3dce8` |
| The automation | `#e9eef6` paper | `#0f1f3a` | `#44516a` | |
| The AI agent | `#0f1f3a` navy | `#ffffff` | `#b7c5db` | `#34507f` |
| How to join | `#0f1f3a` navy, under the street `#0a172e` | `#ffffff` | `#b7c5db` | `#34507f` |
| Footer | `#0a172e` deep | `#ffffff` | `#b7c5db` | `#34507f` |
| 404 page | `#ffffff` white, with the same header and footer | `#0f1f3a` | `#44516a` | |

## Text

| Text | Colour |
| --- | --- |
| Headings and body text on white, paper and gold | `#0f1f3a` (`--ink`) |
| Headings on navy and deep | `#ffffff` (`--white`) |
| Supporting text on white and paper | `#44516a` (`--soft`) |
| Supporting text on navy and deep | `#b7c5db` (`--steel`) |
| Supporting text on gold | `#3d3210` |
| Words that are crossed out | 46% ink and 54% white, which is about `#9198a4` |
| Large numbers of the weeks, and the day that the four weeks show | `#ffc83d` (`--gold`) |
| Text on gold | `#0f1f3a` (`--navy`) |
| Sentences under the tools: waiting, then in their turn | `#5f6c84`, then `#0f1f3a` |
| In the examples: normal, supporting, small | `#0f1f3a`, `#44516a`, `#56627a` |
| In the examples: words in an empty field | `#66728a` |
| In the examples: website of the plant shop | `#12372c` |

## Buttons and links

"Pointer" is a mouse over the button. "Pressed" is a finger or a click, or a button that stays chosen.

| What | At rest | Pointer | Pressed or chosen |
| --- | --- | --- | --- |
| Main button on light grounds | Gold `#ffc83d`, words `#0f1f3a` | Navy `#0f1f3a` runs in from the left, words `#ffffff` | |
| Main button on dark grounds | Gold `#ffc83d`, words `#0f1f3a` | White `#ffffff` runs in from the left, words `#0f1f3a` | |
| Quiet button (`.btn.quiet`, not used today) | No ground, frame and words in the colour of the text | As above | |
| "How to join" in the header | No ground, frame `#34507f`, words `#ffffff` | White, words `#0f1f3a` | After the top of the page: gold `#ffc83d`, words `#0f1f3a` |
| Links in the header | `#ffffff` | A gold line `#ffc83d` | |
| Pause in the header | `#b7c5db` | Words `#ffffff` on `#1a2f55` | Navy `#0f1f3a` on gold `#ffc83d`, with the pointer navy on white |
| Links in the menu | `#ffffff`, line `#34507f` | | `#ffc83d` |
| Links in the footer | `#ffffff` | `#ffc83d` | |
| Links in a text | Colour of the text, line 42% of it | Line in the full colour of the text | |
| Links with a line (`.go`) | Colour of the text, line in the same colour | A gold line `#ffc83d` of 3px runs over it | |
| Tabs in the top of the page | `#b7c5db`, line `#34507f` | `#ffffff` | `#ffffff`, the line fills with gold `#ffc83d` |
| The five tasks on Day 1 | 72% gold and 28% white, about `#ffd773` (on wide screens no ground), words `#0f1f3a` | White `#ffffff` | Navy `#0f1f3a`, words `#ffffff`, line `#2d4a80` that fills with gold |
| Round button "send" | `#0f1f3a`, arrow `#ffffff` | | A short moment `#d99a00` |
| The switch "Paused" and "Running" of a project | Off `#8493ab`, knob `#ffffff` | | On `#1f9d66` |
| Close, in the note | On `#0f1f3a`, sign `#ffffff` | Ground `#1a2f55` | |
| Back and next, in the note | `#ffffff` | Ground `#e9eef6` | Ground `#e9eef6` |
| Rows that open | Colour of the text, plus sign in the same colour | A line `#d99a00` under the words | |
| A week | White, number gold on navy | A line `#d99a00` under the words | Navy, number navy on gold |
| A tool | White tile, edge `#cdd8e6` | A note: gold `#ffc83d`, words `#0f1f3a` | While it works: a gold ring `#ffc83d` |
| The day that the calendar shows | | | A gold mark `#ffc83d` beside the row, a gold ring around the week |

## Lines, focus and selection

| What | Colour |
| --- | --- |
| Lines on light grounds | `#d3dce8`, on the ground of the syllabus `#c5d0df` |
| Lines on dark grounds, and the line under the header after scrolling | `#34507f` |
| The line under the title of a window | `#e1e7ef` |
| Lines in lists and papers | `#dfe6ef`, `#e6ecf4`, `#dfe5ed`, `#d5dde8` |
| Lines in a sheet | `#dbe3ed` |
| The frame around what the keyboard is on (3px) | `#0b7a57` on light grounds, `#ffc83d` on dark grounds |
| Text that somebody selects | Not set: the browser uses its own colours |
| A tap on a phone | No grey flash: `-webkit-tap-highlight-color: transparent` |
| Visitors with their own colours (forced colours) | Buttons get a frame in `ButtonBorder`, plus signs get `CanvasText` |

## Shadows and see-through colours

`u` is the unit of the examples (see `CLAUDE.md`). The build turns `14u` into `calc(14 * var(--u))`.

| What | Value |
| --- | --- |
| Window on a light ground | `0 0 0 1px rgba(15, 31, 58, 0.1), 0 3u 8u rgba(10, 23, 46, 0.08), 0 30u 60u -18u rgba(10, 23, 46, 0.42)` |
| Paper on a light ground | `0 0 0 1px rgba(15, 31, 58, 0.1), 0 3u 8u rgba(10, 23, 46, 0.1), 0 30u 60u -18u rgba(10, 23, 46, 0.42)` |
| Window and paper on a dark ground | `0 2u 6u rgba(3, 9, 22, 0.35), 0 34u 70u -14u rgba(3, 9, 22, 0.8)` |
| Small message on a dark ground | `0 12u 26u -8u rgba(3, 9, 22, 0.7)` |
| Step on a light board | `0 0 0 2u #c3cfde, 0 8u 18u -6u rgba(10, 23, 46, 0.28)` |
| Step on a dark ground | `0 0 0 2u #fff, 0 12u 26u -8u rgba(3, 9, 22, 0.7)` |
| Label that travels along a wire | `0 0 0 1px rgba(15, 31, 58, 0.12), 0 14u 30u -8u rgba(0, 6, 20, 0.6)` |
| Chat window on the gold block | `0 2px 6px rgba(80, 52, 0, 0.12), 0 var(--fall, 40px) 80px -24px rgba(80, 52, 0, 0.5)` |
| Video call on the gold block | `0 40u 80u -24u rgba(80, 52, 0, 0.6)` |
| The AI, answers and windows in the four weeks | `rgba(0, 6, 20, 0.9)`, `rgba(0, 6, 20, 0.8)`, `rgba(0, 6, 20, 0.85)` |
| The recorded lesson | `0 40u 90u -30u rgba(10, 23, 46, 0.6)` |
| Tile of a tool | `0 0 0 1px #cdd8e6, 0 8u 18u -8u rgba(10, 23, 46, 0.4)`, while it works `rgba(10, 23, 46, 0.5)` |
| Note about a tool | `0 26px 50px -16px rgba(10, 23, 46, 0.55)` |
| Calendar | `0 5px 0 -1px #d5dfeb, 0 9px 0 -2px #c3cfde, 0 40px 60px -28px rgba(10, 23, 46, 0.6)` |
| The page behind the note "What you make and learn" | `rgba(8, 17, 34, 0.62)`, before it opens `rgba(8, 17, 34, 0)` |
| Subtitles of the lesson, and its time line | `rgba(8, 17, 34, 0.9)`, `rgba(8, 17, 34, 0.6)` |
| Light around a field, light over a page | `rgba(255, 200, 61, 0.35)`, `rgba(255, 200, 61, 0.32)` |
| Label with the time in Telegram | `rgba(15, 31, 58, 0.13)` |

The other shadows are in the lists of their components.

## Wires and circuits

A wire has three lines: `.w0` waits, `.w1` draws itself when it is in use, `.w2` is the short light that runs through it.

| Where | Waits | In use | Light |
| --- | --- | --- | --- |
| Top of the page, the four weeks, the agent | `#34507f` (`--edge`) | `#ffc83d` (`--gold`) | `#fff` |
| Project 4 on its light board | `#b9c7da` | `#ffc83d` | `#0f1f3a` |
| Project 4 on phones, on the dark ground | `#34507f` | `#ffc83d` | `#fff` |
| Project 8 | `#b9c7da` | `#ffc83d` | `#fff` |
| Live class | `#b9c7da` | `#b9c7da` | `#d99a00` |
| The recorded lesson, on the wall | `#46689f` | `#ffc83d` | |
| The automation in the questions | `#9fb0c8` | | |
| The line that joins the eight projects | `#b9c7da` | `#d99a00` | |
| Tools, in the dark channel | | `#ffc83d` | |
| Labels that travel along a wire | | `#fff` with words `#0f1f3a`, in the questions `#0f1f3a` with words `#fff` | |

## Good, waiting, wrong

| Meaning | Colours |
| --- | --- |
| Done | Round sign `#1f9d66` with a white tick, label `#dcf3e6` with words `#0b6645`, list sign `#d8f0e3` with a tick `#0b6b4a`, button `#0b7a57` with white words |
| Online | `#0b7a57` with white words |
| Switch on, switch off | `#1f9d66`, `#8493ab` |
| Please check | `#fff0c4` with words `#6b4a00` |
| Wrong, live | `#d9452b` with white words |
| Priority low, medium, high | Labels `#e3eaf4`, `#ffedb8`, `#ffd9cd` (words `#8f2a10`). As words under the AI: `#4d5c76`, `#7a5600`, `#b63a1c` |
| Weak answer, good answer | `#b7c5db` with `#b63a1c`, `#cdebdb` with `#0b6645` |
| Works right now | A ring `#ffc83d` |
| Somebody thinks | Three dots `#7888a3` |

## Colours in movement

Only position, size, opacity and drawn lines move. These are the few places where a colour changes in time.

| What happens | From | To |
| --- | --- | --- |
| A row arrives in a sheet (`newrow`) | Gold `#ffc83d` | Its own ground, `#fff0c4` for the newest row |
| A row that has not arrived yet | Words `transparent`, ground `#fff` | |
| "Send" is pressed (`press`) | `#0f1f3a` | `#d99a00` for a moment, then back |
| A button does its work | "Send" `#0f1f3a` | "Sent" `#0b7a57` |
| "Publish" in project 7 | `#0f1f3a` | Pressed `#ffc83d` with navy words, then "Online" `#0b7a57` |
| A text is typed | The rest of it is `transparent` | |
| A page is read | A light `rgba(255, 200, 61, 0.32)` runs over it, lines turn `#e0a912` | The place that was found: `#ffc83d` |
| A document is read, week 4 | `#fff` with lines `#ccd7e5` | `#ffc83d` with lines `#a87400` |
| A file is read, project 3 | No ground | `#fff0c4` |
| Rows are marked, third example | `#fff` | `#ffe7a0` with a dot `#1f9d66` |
| A step in the live class | Edge `#c3cfde` | Edge `#d9452b`, then `#1f9d66` |
| The bell rings in the lesson | Bell `#ee6546`, window `#14264a` | Bell, lamp and wires `#ffc83d`, window `#ffd66e` |
| The street: a house gets light | `#1a2f55` | `#fff`, `#f4f7fb`, `#f5f8fc`, `#cbdceb`, and gold `#ffc83d` for the last one |
| Progress lines | `#34507f`, on Day 1 `#2d4a80`, in the lesson `rgba(8, 17, 34, 0.6)` | `#ffc83d`, in the lesson `#ee6546` |

## Drawings

These drawings are part of the markup. Their colours are fixed.

| Drawing | File | Colours |
| --- | --- | --- |
| The house with the bell | `src/components/sections/LearningDay.astro` | Wall `#2d4f86`, bricks `#3b619d`, pavement `#182c50`, step `#d5deea`, frames `#e9eef6`, sill and lamp `#c3cfde`, dark window and cat `#14264a`, light window `#ffd66e`, light of the lamp `#ffe7a8` (34%) and `#ffc83d`, bell `#ee6546`, hand `#f7cda9`, sleeve `#ee6546`, door `#b5452c`, its edges `#cf5a3e`, its number `#ffe2a8`, its window `#ffd66e`, its knob `#ffc83d` |
| The people behind the door | the same file | `#ffc83d`, `#9ed8bb`, `#f5b1a0` on `#0f1f3a` |
| The three plants | `src/components/pictures/Plant.astro` | Dark leaves and stems `#2f6b4a`, light leaves and cactus `#3c8560`, flower `#fff` and `#e9b949`, spines `#dcefe0`, cactus flower `#e8745a`, pot `#c96f4a`, its rim `#b25f3d` |
| Their grounds | Projects 1 and 7, the street | `#dfeadf`, `#f6d9a6`, `#bfd9ea`, `#f3c3b5`, `#cfe6d6`, `#a9d9bd`, `#b5dfc8`, `#f7dfae`, `#bcd8ec` |
| The breakfast | Project 3, the street | Ground `#ffc83d`, box `#fff` and `#efe6d8`, bread `#c97b2e` and `#9c5d20`, cup `#ee6546`, steam `#fff` |
| The birthday card | `src/components/sections/Journey.astro` | Ground `#ffe08a`, hill `#ffd04f`, branch and feet `#7b4a2d`, leaves `#2f8a5c`, bird `#3f86e6` and `#1f56b0`, beak `#ee6546`, eye `#fff` and `#0f1f3a` |
| The swimming school | the same file | Sky `#c9ecf7`, sun `#ffc83d`, water `#58b8dc` and `#2f93c4` |
| Three finished projects | `src/components/pictures/Work.astro` | `#12372c`, `#8fd3ad`, `#fff`, `#d7ece1`, `#2b8a63`, `#ffc83d`, `#ee6546` |
| The rings of the calendar | `src/components/sections/Syllabus.astro` | A round metal look from `#8596b1` over `#e6ecf5` to `#7486a3` |
| Signs | `src/components/pictures/Icon.astro` | Always the colour of the text next to them |

## Scripts

The scripts in `src/scripts/` hold no colours. They only set classes and attributes (`in`, `done`, `on`, `lit`, `data-now`, `data-logos`), and the styles choose the colour. The data in `src/data/` and `src/settings.ts` hold no colours either.

A few colours are written in the TypeScript part or in the markup of a component:

| File | Colours |
| --- | --- |
| `src/components/projects/Showcase.astro`, line 5 | The round signs of the five people: `#ffc83d`, `#9fd8b9`, `#b9d0ee`, `#f6b5a2`, `#ffffff` |
| `src/components/projects/Website.astro`, line 7 | Grounds of the three plants: `#cfe6d6`, `#f6d9a6`, `#bfd9ea` |
| `src/components/projects/Toolkit.astro`, lines 25 to 27 | Grounds of the three plants: `#f6d9a6`, `#bfd9ea`, `#f3c3b5` |
| `src/components/projects/LaunchKit.astro`, line 34 | The three posts: `#0f1f3a` with `#fff`, `#f7846a` with `#0f1f3a`, `#cdebdb` with `#0f1f3a` |
| `src/components/pictures/Skyline.astro`, line 53 | Grounds of the three plants: `#b5dfc8`, `#f7dfae`, `#bcd8ec` |
| `src/components/pictures/Plant.astro`, line 4 | The ground when no other is given: `#dfeadf` |

## Browser

| What | Value | Where |
| --- | --- | --- |
| Colour of the browser bar on phones | `#0f1f3a` | `<meta name="theme-color">` in `src/layouts/Base.astro` |
| Colour scheme | `only light` | `color-scheme` in `src/styles/global.css` |
| Small icon in the tab | The crest, see "Brand files" | `<link rel="icon">` in `src/layouts/Base.astro` |

## Print, PDF and link picture

| What | Colours |
| --- | --- |
| A visitor prints the page (`src/styles/print.css`) | White paper, all words `#0f1f3a`, supporting text `#44516a`, lines `#d3dce8`. The examples, buttons and signs are not printed. The gold marks behind "A web browser" and the red lines through "Coding" stay. |
| The PDF with the 4-week plan (`scripts/plan.css`) | Boxes `#0f1f3a` with words `#fff`, `#b7c5db` and `#dbe4f0`, gold `#ffc83d` for the week numbers and the finished projects, words of the days `#0f1f3a` and `#44516a`, lines `#d3dce8` |
| The line at the bottom of every page of the PDF (`scripts/make-files.mjs`) | `#44516a` |
| The link picture `public/images/share.png` | The top of the page as it is on the screen: navy `#0f1f3a`, words `#fff` and the crest |

## Brand files

They are never changed, in no theme.

| File | Colours |
| --- | --- |
| The crest: `public/images/crest-96.webp`, `crest-160.webp`, `crest-336.webp` | White lines and dark blue areas, about `#101e37`, on a transparent ground. It lies directly on dark grounds, never in a box. |
| The icons: `public/images/icon-48.png`, `icon-192.png` | The crest in its own dark blue, on a transparent ground |
| The logos of the 24 tools in `public/logos/` | The official colours of their owners. They lie on light grounds or on white tiles: `chatgpt`, `cursor`, `elevenlabs` and `ideogram` are black, and `pinecone` is `#201d1e`. |

## Every colour, file by file

This list was made from the code itself. "Pointer" means that the rule is only for a mouse, "narrow form" is the form of an example for phones, "from 46em" is a screen width.

### The shared styles

**`src/styles/global.css`**: Everything that all parts share: grounds, text, links, buttons, rows that open. Its base colours are in the first table of this file.

| What it is for | Colour | Where |
| --- | --- | --- |
| Tells the browser which colours its own parts (scroll bar, fields) should have | `only light` | `:root` color-scheme, line 4 |
| The ground of the page | `#ffffff` (`--white`) | `body` background, line 52 |
| Headings and texts on the page | `#0f1f3a` (`--ink`) | `body` color, line 53 |
| No grey flash when somebody taps on a phone | `transparent` | `body` -webkit-tap-highlight-color, line 57 |
| Supporting text (`--soft` of its surroundings) | `#44516a` (`--soft`) | `.lead` color, line 69<br>`.soft` color, line 71 |
| The dark sections: top of the page, projects 2, 4 and 6, live class, the agent, How to join | `#0f1f3a` (`--navy`) | `.dark` background, line 83 |
| Headings and names on dark grounds | `#ffffff` (`--white`) | `.dark` color, line 83 |
| Supporting text on dark grounds | `#b7c5db` (`--steel`) | `.dark` --soft, line 83 |
| Lines and quiet frames on dark grounds | `#34507f` (`--edge`) | `.dark` --line, line 83 |
| What is alive, chosen or comes next: main buttons, the open tab, "You", the way so far | `#ffc83d` (`--gold`) | `.dark :focus-visible` outline-color, line 84<br>`.go` background, line 88<br>`.btn` background, line 93 |
| The line under a link: 42% of the colour of the text | `color-mix(in srgb, currentColor 42%, transparent)` | `a` text-decoration-color, line 87 |
| Takes the colour of the text around it | `currentColor` | `.go` background, line 88<br>`.btn.quiet` box-shadow, line 100<br>`pointer › a:not(.btn, .go):hover` text-decoration-color, line 103<br>`.fold .sign::before, .fold .sign::after` background, line 123 |
| Words on gold | `#0f1f3a` (`--navy`) | `.btn` --on, line 90 |
| The main button under the pointer | `#0f1f3a` (`--navy`) | `.btn` --over, line 90 |
| Words on the main button under the pointer | `#ffffff` (`--white`) | `.btn` --over-text, line 90 |
| The states of a button, see "Buttons and links" | `var(--over)` | `.btn` background, line 93 |
| The states of a button, see "Buttons and links" | `var(--on)` | `.btn` color, line 93 |
| The main button under the pointer, on dark grounds | `#ffffff` (`--white`) | `.dark .btn` --over, line 99 |
| Words on the main button under the pointer, on dark grounds | `#0f1f3a` (`--navy`) | `.dark .btn` --over-text, line 99 |
| Nothing to see: hidden or see-through | `transparent` | `.btn.quiet` background-color, line 100 |
| The states of a button, see "Buttons and links" | `var(--over-text)` | `pointer › .btn:hover` color, line 105 |
| The frame around what the keyboard is on | `#0b7a57` (`--go`) | `:focus-visible` outline, line 107 |
| The link "Skip to the main content", which only the keyboard shows | `#0f1f3a` (`--ink`) | `.skip` background, line 111 |
| Words on the link "Skip to the main content" | `#ffffff` (`--white`) | `.skip` color, line 111 |
| A line (`--line` of its surroundings) | `#d3dce8` (`--line`) | `.fold` border-bottom, line 118<br>`.fold:first-child` border-top, line 119 |
| What is alive, as a thin line or a small mark on a light surface | `#d99a00` (`--gold-deep`) | `pointer › .js .fold button:hover .t` text-decoration-color, line 132 |
| The small dots in lists | `#8ea0b8` | `.points li::before` background, line 137 |
| The tile under a logo | `#ffffff` (`--white`) | `.dark .toolrow img` background, line 143 |
| The visitor uses their own colours (forced colours) | `ButtonBorder` | `own colours of the visitor › .btn` border, line 154 |
| The visitor uses their own colours (forced colours) | `CanvasText` | `own colours of the visitor › .fold .sign::before, .fold .sign::after` background, line 155 |

**`src/styles/pictures.css`**: The parts of which the examples are made: windows, paper, chats, sheets, steps, wires.

| What it is for | Colour | Where |
| --- | --- | --- |
| Words in the examples | `#0f1f3a` (`--ink`) | `.pic > div, .set` color, line 24<br>`.ask` color, line 193 |
| Nothing to see: hidden or see-through | `transparent` | `.live .film:not(.done) [data-type]:not(.ready)` color, line 76<br>`.typed-b` color, line 77<br>`.canvas` background-image, line 146<br>`.live .film:not(.done) tr[data-in]:not(.in) td` color, line 211 |
| The cursor, when `--caret` is not set: the colour of the text | `currentColor` | `.typing .typed-a` background, line 81 |
| A text that is marked with a pen (when `--mark` is not set) | `#ffd975` | `mark` background, line 89 |
| A wire that waits, on dark grounds (when `--wire` is not set) | `#34507f` (`--edge`) | `.net path` stroke, line 103 |
| A wire that is in use | `#ffc83d` (`--gold`) | `.wire .w1` stroke, line 104 |
| The short light that runs through a wire, on dark grounds (when `--msg` is not set) | `#fff` | `.wire .w2` stroke, line 108 |
| The small label that travels along a wire | `#fff` | `.parcel b` background, line 118 |
| Words on the small label that travels along a wire | `#0f1f3a` (`--navy`) | `.parcel b` color, line 118 |
| Edge and shadow of the small label that travels along a wire | `0 0 0 1px rgba(15, 31, 58, 0.12), 0 14u 30u -8u rgba(0, 6, 20, 0.6)` | `.parcel b` box-shadow, line 118 |
| Supporting words in windows and on paper | `#44516a` | `.win, .paper, .pill, .phone` --soft, line 133 |
| Thin lines in windows and on paper | `#d3dce8` | `.win, .paper, .pill, .phone` --line, line 133 |
| The inside of a window | `#fff` | `.win` background, line 134<br>`.live .film:not(.done) tr[data-in]:not(.in) td` background-color, line 211 |
| Edge and shadow of a window | `0 0 0 1px rgba(15, 31, 58, 0.1), 0 3u 8u rgba(10, 23, 46, 0.08), 0 30u 60u -18u rgba(10, 23, 46, 0.42)` | `.win` box-shadow, line 134 |
| The shadow of windows and paper on dark grounds | `0 2u 6u rgba(3, 9, 22, 0.35), 0 34u 70u -14u rgba(3, 9, 22, 0.8)` | `.dark .win` box-shadow, line 135<br>`.dark .paper` box-shadow, line 232 |
| The line under the title of a window | `#e1e7ef` | `.win .cap` border-bottom, line 136<br>`.chat .head` border-bottom, line 173 |
| The label "done" or "sent" | `#dcf3e6` | `.sent` background, line 139 |
| Words on the label "done" or "sent" | `#0b6645` | `.sent` color, line 139 |
| Supporting text (`--soft` of its surroundings) | `#44516a` (`--soft`) | `.switch` color, line 141<br>`.row small` color, line 168<br>`.event small` color, line 222 |
| A switch that is on | `#1f9d66` (`--ok`) | `.switch i` background, line 142 |
| The knob of a switch | `#fff` | `.switch i::after` background, line 143 |
| The board on which steps are joined | `#f5f8fc` | `.canvas` background-color, line 146 |
| The dots on the board | `#c7d2e1` | `.canvas` background-image, line 146 |
| The tile of a step | `#fff` | `.node .b` background, line 150<br>`.pill` background, line 161 |
| Words and signs on the tile of a step | `#0f1f3a` (`--ink`) | `.node .b` color, line 150<br>`.pill` color, line 161 |
| Edge and shadow of the tile of a step | `0 0 0 2u #c3cfde, 0 8u 18u -6u rgba(10, 23, 46, 0.28)` | `.node .b` box-shadow, line 150 |
| Edge and shadow of the tile of a step on dark grounds | `0 0 0 2u #fff, 0 12u 26u -8u rgba(3, 9, 22, 0.7)` | `.dark .node .b` box-shadow, line 151 |
| The ring around what works right now | `#ffc83d` (`--gold`) | `.ring` box-shadow, line 155 |
| The round sign "done" | `#1f9d66` (`--ok`) | `.tick` background, line 156<br>`.tick2` background, line 169 |
| The tick in this sign (part of a small picture) | `#fff` | `.tick` background, line 156<br>`.tick2` background, line 169 |
| The edge around the round sign "done" | `#fff` | `.tick` box-shadow, line 156 |
| The shadow of a small message on dark grounds | `0 12u 26u -8u rgba(3, 9, 22, 0.7)` | `.dark .pill` box-shadow, line 163 |
| The round sign of an assistant | `#0f1f3a` (`--ink`) | `.chat .face` background, line 174 |
| The sign on it | `#fff` | `.chat .face` color, line 174 |
| The small line under a name in a window | `#56627a` | `.chat .head small` color, line 177 |
| The message of a person | `#0f1f3a` (`--ink`) | `.msg.me` background, line 180 |
| Words in the message of a person | `#fff` | `.msg.me` color, line 180 |
| The message of the AI | `#e9eff7` | `.msg.ai` background, line 181 |
| The three dots while somebody thinks | `#7888a3` | `.dots i` background, line 187 |
| The small label with the source of an answer | `#fff` | `.src` background, line 191 |
| Edge of the label with the source of an answer | `#cbd6e4` | `.src` box-shadow, line 191 |
| The sign on the label with the source, and the signs in a list of sources | `#0b7a57` (`--go`) | `.src svg` color, line 192 |
| The edge of a field | `#c3cedd` | `.ask` border, line 193 |
| The cursor | `#d99a00` (`--gold-deep`) | `.ask` --caret, line 193 |
| The pale words in an empty field | `#66728a` | `.ask .hint` color, line 194 |
| The round button that sends a message | `#0f1f3a` (`--ink`) | `.send` background, line 195 |
| The arrow on the round button | `#fff` | `.send` color, line 195 |
| The round button at the moment when it is pressed | `#d99a00` (`--gold-deep`) | `@keyframes press › 40%` background, line 199 |
| The lines of a sheet | `#dbe3ed` | `.sheet th, .sheet td` border, line 204 |
| The numbers and the first row of a sheet | `#f2f6fa` | `.sheet tr > :first-child` background, line 205<br>`.sheet .h td` background, line 207 |
| The numbers of the rows in a sheet | `#566279` | `.sheet tr > :first-child` color, line 205 |
| The newest row | `#fff0c4` | `.sheet .new td` background, line 208 |
| The short light when a row arrives | `#ffc83d` (`--gold`) | `@keyframes newrow › 0%, 30%` background-color, line 214 |
| The round sign in a list of finished steps | `#d8f0e3` | `.did i` background, line 227 |
| The tick in the list of finished steps | `#0b6b4a` | `.did i` color, line 227 |
| A sheet of paper | `#fff` | `.paper` background, line 231 |
| Edge and shadow of a sheet of paper | `0 0 0 1px rgba(15, 31, 58, 0.1), 0 3u 8u rgba(10, 23, 46, 0.1), 0 30u 60u -18u rgba(10, 23, 46, 0.42)` | `.paper` box-shadow, line 231 |

**`src/layouts/Base.astro`**: The head of the page.

| What it is for | Colour | Where |
| --- | --- | --- |
| The bar of the browser on phones | `#0f1f3a` | drawing or markup, line 22 |

### Header, menu and footer

**`src/components/Header.astro`**

| What it is for | Colour | Where |
| --- | --- | --- |
| Lines and quiet frames on dark grounds | `#34507f` (`--edge`) | `.scrolled .top` box-shadow, line 30<br>`from 46em › nav .btn` box-shadow, line 60 |
| Supporting text on dark grounds | `#b7c5db` (`--steel`) | `.hold` color, line 41 |
| Takes the colour of the text around it | `currentColor` | `.hold svg` fill, line 43 |
| Words on gold | `#0f1f3a` (`--navy`) | `.hold[aria-pressed='true']` color, line 46<br>`from 46em › .past nav .btn` color, line 61 |
| What is alive, chosen or comes next: main buttons, the open tab, "You", the way so far | `#ffc83d` (`--gold`) | `.hold[aria-pressed='true']` background, line 46<br>`from 46em › nav a:not(.btn)::after` background, line 57<br>`from 46em › .past nav .btn` background-color, line 61<br>`from 46em › .past nav .btn` box-shadow, line 61 |
| Nothing to see: hidden or see-through | `transparent` | `from 46em › nav .btn` background-color, line 60 |
| Headings and names on dark grounds | `#ffffff` (`--white`) | `pointer › .hold:hover` color, line 66 |
| A quiet surface that lies on a dark ground | `#1a2f55` (`--rise`) | `pointer › .hold:hover` background, line 66 |
| Words on the main button under the pointer, on dark grounds | `#0f1f3a` (`--navy`) | `pointer › .hold[aria-pressed='true']:hover` color, line 67 |
| The main button under the pointer, on dark grounds | `#ffffff` (`--white`) | `pointer › .hold[aria-pressed='true']:hover` background, line 67 |

**`src/components/Menu.astro`**

| What it is for | Colour | Where |
| --- | --- | --- |
| Lines and quiet frames on dark grounds | `#34507f` (`--edge`) | `li` border-bottom, line 47 |
| What is alive, chosen or comes next: main buttons, the open tab, "You", the way so far | `#ffc83d` (`--gold`) | `li a:active` color, line 49 |

**`src/components/Footer.astro`**

| What it is for | Colour | Where |
| --- | --- | --- |
| The darkest ground: the four weeks and the footer | `#0a172e` (`--deep`) | `.foot` background, line 39 |
| Lines and quiet frames on dark grounds | `#34507f` (`--edge`) | `.low` border-top, line 47 |
| Supporting text on dark grounds | `#b7c5db` (`--steel`) | `.low` color, line 47 |
| Headings and names on dark grounds | `#ffffff` (`--white`) | `.low > :first-child` color, line 48 |
| What is alive, chosen or comes next: main buttons, the open tab, "You", the way so far | `#ffc83d` (`--gold`) | `pointer › li a:hover` color, line 50 |

### The top of the page and its four examples

**`src/components/sections/Hero.astro`**: The wall, the tabs and the frame around the example.

| What it is for | Colour | Where |
| --- | --- | --- |
| Supporting text on dark grounds | `#b7c5db` (`--steel`) | `.prog` color, line 45<br>`.tabs button` color, line 53 |
| What is alive, chosen or comes next: main buttons, the open tab, "You", the way so far | `#ffc83d` (`--gold`) | `.prog b` color, line 46<br>`.line i` background, line 57<br>`.stage .doing` color, line 97 |
| Headings and names on dark grounds | `#ffffff` (`--white`) | `.tabs button[aria-pressed='true'], .live .all .tabs button` color, line 54<br>`.stage .node .t` color, line 96<br>`pointer › .tabs button:hover` color, line 188 |
| Lines and quiet frames on dark grounds | `#34507f` (`--edge`) | `.line` background, line 56<br>`.scene::after` box-shadow, line 78 |
| The dots of the wall | `#2a4371` | `.scene::before` background, line 68 |
| Nothing to see: hidden or see-through | `transparent` | `.scene::before` background, line 68 |
| The dark sections: top of the page, projects 2, 4 and 6, live class, the agent, How to join | `#0f1f3a` (`--navy`) | `.stage .node .tick` box-shadow, line 95 |
| The shadow of windows and phones in the top of the page, on small screens | `0 10u 22u -12u rgba(3, 9, 22, 0.6)` | `narrow form › .stage .front > .win` box-shadow, line 117 |

**`src/components/tour/Customers.astro`**: "Answers new customers"

| What it is for | Colour | Where |
| --- | --- | --- |
| The edge of a field | `#c3cedd` | `.field` border, line 72 |
| The cursor | `#d99a00` (`--gold-deep`) | `.field` --caret, line 72<br>`.msg1 p` --caret, line 89 |
| What is alive, as a thin line or a small mark on a light surface | `#d99a00` (`--gold-deep`) | `.field.big` border-color, line 73 |
| The light around the field in which somebody writes | `rgba(255, 200, 61, 0.35)` | `.field.big` box-shadow, line 73 |
| Buttons inside the examples | `#0f1f3a` (`--ink`) | `.press` background, line 74 |
| Words on the buttons inside the examples | `#fff` | `.press` color, line 74 |
| A button inside the examples when the work is done | `#0b7a57` (`--go`) | `.press .ok` background, line 76 |
| Supporting text (`--soft` of its surroundings) | `#44516a` (`--soft`) | `.msg1 small` color, line 88 |

**`src/components/tour/Handbook.astro`**: "Knows your documents"

| What it is for | Colour | Where |
| --- | --- | --- |
| The first sheet under a page | `#dfe7f1` | `.p2` background, line 68 |
| The second sheet under a page | `#c3cfdf` | `.p3` background, line 69 |
| The line under the name of a paper | `#d5dde8` | `.name` border-bottom, line 70 |
| Small words at the top of a page | `#56627a` | `.name` color, line 70 |
| The lower edge of the light that runs over a page | `#d99a00` (`--gold-deep`) | `.scan` border-bottom, line 73 |
| Nothing to see: hidden or see-through | `transparent` | `.scan` background, line 73 |
| The light that runs over a page while it is read | `rgba(255, 200, 61, 0.32)` | `.scan` background, line 73 |

**`src/components/tour/Jobs.astro`**: "Finds jobs on Telegram"

| What it is for | Colour | Where |
| --- | --- | --- |
| The inside of a window | `#fff` | `.sheet .new td` background, line 71<br>`.live .film:not(.done) .data:not(:has(i.in)) td` background, line 73 |
| The rows that the assistant marks in the third example | `#ffe7a0` | `.sheet .data td` background, line 72 |
| The dot in front of the marked rows | `#1f9d66` (`--ok`) | `.sheet td i` background, line 74 |
| The phone in the third example | `#050c1b` | `.phone` background, line 76 |
| Edge and shadow of the phone in the third example | `0 0 0 2u #40587f, 0 34u 70u -14u rgba(3, 9, 22, 0.8)` | `.phone` box-shadow, line 76 |
| The ground of the chat in the third example | `#cfdfec` | `.scr` background, line 77 |
| The top and the bottom of a Telegram chat | `#fff` | `.hd` background, line 78<br>`.wr` background, line 86 |
| Small words in the chat of the third example | `#5b6b82` | `.hd small` color, line 81 |
| The message of the assistant in Telegram | `#fff` | `.tg` background, line 83 |
| The message of the person in the chat of the third example | `#d9f7c0` | `.tg.me` background, line 84 |
| The blue of Telegram: the cursor and the round button | `#2a9fd8` | `.wr` --caret, line 86<br>`.wr .send` background, line 88 |
| The pale words in an empty field | `#66728a` | `.wr .hint` color, line 87 |
| The shadow of windows and phones in the top of the page, on small screens | `0 10u 22u -12u rgba(3, 9, 22, 0.6)` | `narrow form › .phone` box-shadow, line 90 |

**`src/components/tour/Site.astro`**: "Puts a website online"

| What it is for | Colour | Where |
| --- | --- | --- |
| The cursor | `#d99a00` (`--gold-deep`) | `.write` --caret, line 49<br>`.url` --caret, line 58 |
| Supporting text (`--soft` of its surroundings) | `#44516a` (`--soft`) | `.note` color, line 54 |
| Words on the website of the plant shop | `#12372c` | `.site` color, line 55 |
| The bar of the browser in the fourth example | `#e6ecf4` | `.bar` background, line 56 |
| The dots in the bar of the browser in the fourth example | `#b5c0d0` | `.bar > i` background, line 57 |
| The field for the address in a browser | `#fff` | `.url` background, line 58 |
| The address in the fourth example | `#0f1f3a` (`--ink`) | `.url` color, line 58 |
| The button when the website is online | `#0b7a57` (`--go`) | `.on` background, line 59 |
| Words on the publish button | `#fff` | `.on` color, line 59 |
| The green top of the website in the fourth example | `#bfe8d1` | `.hi` background, line 63 |
| The button on the website of the plant shop | `#12372c` | `.see` background, line 65 |
| Words on the button of the website | `#fff` | `.see` color, line 65 |
| The grey parts of a website that is still made | `#e3e9f1` | `.bone` background, line 68 |

**`src/components/tour/Ghost.astro`**: The large quiet windows in the wall.

| What it is for | Colour | Where |
| --- | --- | --- |
| The large quiet windows in the wall | `#172a4d` | `.ghost` background, line 9 |
| The lines in the large quiet windows of the wall | `#1e345e` | `.ghost i` background, line 10 |

### You can start from zero, and Day 1

**`src/components/sections/Who.astro`**

| What it is for | Colour | Where |
| --- | --- | --- |
| Supporting text (`--soft` of its surroundings) | `#44516a` (`--soft`) | `.need p` color, line 85 |
| The words that are crossed out | `color-mix(in srgb, var(--ink) 46%, white)` | `.no span` color, line 88 |
| The line through the words that are crossed out | `#ee6546` (`--coral`) | `.no span` background, line 88 |
| The pen behind "A web browser" and "An email address" | `#ffc83d` (`--gold`) | `.yes span` background, line 89 |
| Headings and texts on the page | `#0f1f3a` (`--ink`) | `.live .no span:not(.drawn)` color, line 92 |
| The two bright blocks: Day 1 and project 8 | `#ffc83d` (`--gold`) | `.first` background, line 96 |
| The five tasks on Day 1 | `color-mix(in srgb, var(--gold) 72%, white)` | `.tasks button` background, line 100 |
| The task that runs | `#0f1f3a` (`--navy`) | `.tasks button[aria-pressed='true']` background, line 102 |
| Words on the task that runs | `#ffffff` (`--white`) | `.tasks button[aria-pressed='true']` color, line 102 |
| The quiet part of the line that shows the time | `#2d4a80` | `.line i` background, line 105 |
| The inside of a window | `#ffffff` (`--white`) | `.chatw` background, line 107<br>`.tabs .on` background, line 110<br>`.typed` background, line 132 |
| The near shadow of the window on the bright block | `rgba(80, 52, 0, 0.12)` | `.chatw` box-shadow, line 107 |
| The far shadow of the window on the bright block | `rgba(80, 52, 0, 0.5)` | `.chatw` box-shadow, line 107 |
| The bar of a browser or a row of tabs | `#dfe6f0` | `.tabs` background, line 108 |
| The message of a person | `#0f1f3a` (`--navy`) | `.me` background, line 118 |
| Words in the message of a person | `#ffffff` (`--white`) | `.me` color, line 118 |
| What is alive, as a thin line or a small mark on a light surface | `#d99a00` (`--gold-deep`) | `.ans li::before` background, line 122 |
| The three dots while somebody thinks | `#7888a3` | `.wait i` background, line 125 |
| The edge of a field | `#c3cedd` | `.write` border, line 129 |
| The cursor | `#d99a00` (`--gold-deep`) | `.write` --caret, line 129 |
| The pale words in an empty field | `#66728a` | `.hint` color, line 131 |
| The round button that sends a message | `#0f1f3a` (`--navy`) | `.go2` background, line 136 |
| The arrow on the round button | `#ffffff` (`--white`) | `.go2` color, line 136 |
| A task under the pointer | `#ffffff` (`--white`) | `pointer › .tasks button:not([aria-pressed='true']):hover` background, line 167 |
| Nothing to see: hidden or see-through | `transparent` | `some screens › .tasks button` background, line 196 |

### What you will build, and its eight examples

**`src/components/sections/Projects.astro`**: The blocks, the switch, the line between the projects and the note "What you make and learn".

| What it is for | Colour | Where |
| --- | --- | --- |
| The quiet sections: projects 1, 3, 5 and 7, the lesson, the syllabus, the automation | `#e9eef6` (`--paper`) | `.block:not(.dark)` background, line 96 |
| The two bright blocks: Day 1 and project 8 | `#ffc83d` (`--gold`) | `.block.b8` background, line 97 |
| Supporting text on a bright block | `#3d3210` | `.block.b8` --soft, line 97 |
| Supporting text (`--soft` of its surroundings) | `#44516a` (`--soft`) | `.when` color, line 98<br>`.say` color, line 101<br>`dd` color, line 124<br>`.turn small` color, line 256 |
| The label "Project 1" on light grounds | `#0f1f3a` (`--navy`) | `.when b` background, line 99 |
| Words on the label "Project 1" | `#ffffff` (`--white`) | `.when b` color, line 99 |
| What is alive, chosen or comes next: main buttons, the open tab, "You", the way so far | `#ffc83d` (`--gold`) | `.dark .when b` background, line 100 |
| Words on gold | `#0f1f3a` (`--navy`) | `.dark .when b` color, line 100 |
| A switch that is off | `#8493ab` | `.power i` background, line 112 |
| The knob of a switch | `#ffffff` (`--white`) | `.power i::after` background, line 113 |
| A switch that is on | `#1f9d66` (`--ok`) | `.power[aria-checked='true'] i` background, line 114 |
| A line (`--line` of its surroundings) | `#d3dce8` (`--line`) | `.more` border-top, line 119<br>`.turn` border-top, line 254<br>`.turn button + button` border-left, line 257 |
| A wire that waits, on light surfaces | `#b9c7da` | `.branch path` stroke, line 128<br>`from 67.5em › .live .trunk` background, line 221 |
| A wire that is in use, on light surfaces | `#d99a00` (`--gold-deep`) | `.branch .w1` stroke, line 129<br>`.branch .frame` stroke, line 131<br>`from 67.5em › .trunk i` background, line 222 |
| The note "What you make and learn" | `#ffffff` (`--white`) | `.panel` background, line 238 |
| Words in the note "What you make and learn" | `#0f1f3a` (`--ink`) | `.panel` color, line 238 |
| The page behind the note, before it opens | `rgba(8, 17, 34, 0)` | `.panel::backdrop` background, line 239<br>`@starting-style  › .panel[open]::backdrop` background, line 242 |
| The page behind the note, when it is open | `rgba(8, 17, 34, 0.62)` | `.panel[open]::backdrop` background, line 241 |
| The top of the note "What you make and learn" | `#0f1f3a` (`--navy`) | `.top5` background, line 244 |
| Words in the top of the note | `#ffffff` (`--white`) | `.top5` color, line 244 |
| The buttons "back" and "next" in the note, under the pointer or pressed | `#e9eef6` (`--paper`) | `.turn button:active` background, line 258<br>`pointer › .turn button:hover` background, line 270 |
| The round button "close" under the pointer | `#1a2f55` (`--rise`) | `pointer › .x:hover` background, line 269 |

**`src/components/projects/Toolkit.astro`**: Project 1

| What it is for | Colour | Where |
| --- | --- | --- |
| Supporting text (`--soft` of its surroundings) | `#44516a` (`--soft`) | `.sub` color, line 44<br>`.who` color, line 65 |
| The line between two parts of a paper | `#dfe6ef` | `li` border-top, line 46<br>`.who` border-bottom, line 65 |
| The line "every task has its tool" | `#e6edf6` | `.box` background, line 48 |
| The inner edge of the line "every task has its tool" | `rgba(15, 31, 58, 0.16)` | `.box` box-shadow, line 48 |
| Words in the line "every task has its tool" | `#0b5c42` | `.box span` color, line 49 |
| The tile under a logo | `#fff` | `.tile` background, line 52 |
| Edge and shadow of the small logo tiles | `0 0 0 1px #cfd9e6, 0 3u 6u rgba(15, 31, 58, 0.12)` | `.tile` box-shadow, line 52 |
| Words in the examples | `#0f1f3a` (`--ink`) | `.who b` color, line 66 |
| The inside of a window | `#fff` | `.reply .sent` box-shadow, line 70 |
| The shadow of the label "you checked it" | `rgba(10, 23, 46, 0.25)` | `.reply .sent` box-shadow, line 70 |
| The ground of the large plant picture | `#dfeadf` | `narrow form › .photo` background, line 82 |
| The warm ground of a plant picture | `#f6d9a6` | drawing or markup, line 25 |
| The cool ground of a plant picture | `#bfd9ea` | drawing or markup, line 26 |
| The rose ground of a plant picture | `#f3c3b5` | drawing or markup, line 27 |

**`src/components/projects/Prompts.astro`**: Project 2

| What it is for | Colour | Where |
| --- | --- | --- |
| The cursor | `#d99a00` (`--gold-deep`) | `.weak` --caret, line 36 |
| The line between two parts of a paper | `#dfe6ef` | `dl div + div` border-top, line 39 |
| The pen under the names of the four parts | `#ffc83d` (`--gold`) | `dt` background, line 40 |
| Words on the two answers | `#0f1f3a` (`--ink`) | `.card` color, line 42 |
| The weak answer | `#b7c5db` | `.bad` background, line 43 |
| The good answer | `#cdebdb` | `.good` background, line 44 |
| The label on both answers | `#fff` | `.say` background, line 45 |
| The words "Could be for any shop" | `#b63a1c` | `.bad .say` color, line 47 |
| The words "Made for your customers" | `#0b6645` | `.good .say` color, line 48 |
| Headings and names on dark grounds | `#fff` | `.library` color, line 49 |
| The cards of the library, first kind | `#fff` | `.cards i` background, line 51 |
| The thin edge between two cards | `rgba(15, 31, 58, 0.24)` | `.cards i` box-shadow, line 51 |
| The cards of the library, second kind | `#dbe5f2` | `.cards i:nth-child(3n + 1)` background, line 52 |
| The cards of the library, third kind | `#b7c5db` | `.cards i:nth-child(4n)` background, line 53 |
| What is alive, chosen or comes next: main buttons, the open tab, "You", the way so far | `#ffc83d` (`--gold`) | `.cards .new` background, line 54 |

**`src/components/projects/LaunchKit.astro`**: Project 3

| What it is for | Colour | Where |
| --- | --- | --- |
| The message of the person to Claude | `#ece8df` | `.cowork .msg` background, line 51 |
| Words in the examples | `#0f1f3a` (`--ink`) | `.cowork .msg` color, line 51 |
| The line between two parts of a paper | `#dfe6ef` | `.over` border-top, line 54 |
| What is alive, as a thin line or a small mark on a light surface | `#d99a00` (`--gold-deep`) | `.folder .cap svg` color, line 59 |
| The line between two rows of a list | `#e6ecf4` | `.folder li` border-top, line 60 |
| The file that is read right now | `#fff0c4` | `.folder li[data-now='read']` background, line 62 |
| The yellow note "How we sound" | `#ffe7a3` | `.note` background, line 75 |
| The colour of this post, given in the markup | `var(--c)` | `.posts div` background, line 84 |
| The colour of this post, given in the markup | `var(--t)` | `.posts div` color, line 84 |
| The shadow of the posts | `0 18u 34u -12u rgba(10, 23, 46, 0.4)` | `.posts div` box-shadow, line 84 |
| The label "done" or "sent" | `#dcf3e6` | `.ok` background, line 89 |
| Words on the label "done" or "sent" | `#0b6645` | `.ok` color, line 89 |
| The label "please check" | `#fff0c4` | `.wait` background, line 90 |
| Words on the label "please check" | `#6b4a00` | `.wait` color, line 90 |
| The ground of the breakfast picture | `#ffc83d` | drawing or markup, line 30 |
| The breakfast box | `#fff` | drawing or markup, line 30 |
| Its shaded rim | `#efe6d8` | drawing or markup, line 30 |
| The bread | `#c97b2e` | drawing or markup, line 30 |
| The lines on the bread | `#9c5d20` | drawing or markup, line 30 |
| The cup | `#ee6546` | drawing or markup, line 30 |
| The handle of the cup | `#ee6546` | drawing or markup, line 30 |
| The steam | `#fff` | drawing or markup, line 30 |
| The first post | `#0f1f3a` | drawing or markup, line 34 |
| Words on the first post | `#fff` | drawing or markup, line 34 |
| The second post | `#f7846a` | drawing or markup, line 34 |
| Words on the second and third post | `#0f1f3a` | drawing or markup, line 34 |
| The third post | `#cdebdb` | drawing or markup, line 34 |

**`src/components/projects/Requests.astro`**: Project 4

| What it is for | Colour | Where |
| --- | --- | --- |
| A wire that waits, on light surfaces | `#b9c7da` | `.net` --wire, line 79 |
| The short light that runs through a wire, on light surfaces | `#0f1f3a` (`--navy`) | `.net` --msg, line 79 |
| Edge and shadow of a small window that lies on a board | `0 0 0 1px rgba(15, 31, 58, 0.12), 0 4u 10u rgba(10, 23, 46, 0.08), 0 26u 50u -18u rgba(10, 23, 46, 0.36)` | `.win:not(.board, .alert)` box-shadow, line 80 |
| The cursor | `#d99a00` (`--gold-deep`) | `.one p` --caret, line 86 |
| Buttons inside the examples | `#0f1f3a` (`--navy`) | `.do` background, line 88 |
| Words on the buttons inside the examples | `#fff` | `.do` color, line 88 |
| A button inside the examples when the work is done | `#0b7a57` (`--go`) | `.do .ok` background, line 90 |
| Edge and shadow of the AI tile in project 4 | `0 0 0 2u var(--navy), 0 18u 34u -10u rgba(10, 23, 46, 0.5)` | `.node .b` box-shadow, line 92 |
| Words in the examples | `#0f1f3a` (`--ink`) | `.node .t` color, line 95 |
| The word "low" | `#4d5c76` | `.l0` color, line 97 |
| The word "medium" | `#7a5600` | `.l1` color, line 97 |
| The word "high" | `#b63a1c` | `.l2` color, line 97 |
| The label "low" | `#e3eaf4` | `.t0` background, line 104 |
| The label "medium" | `#ffedb8` | `.t1` background, line 104 |
| The label "high" | `#ffd9cd` | `.t2` background, line 104 |
| The word on the label "high" | `#8f2a10` | `.t2` color, line 104 |
| Nothing to see: hidden or see-through | `transparent` | `.live .film:not(.done) tr:not(.in, .h) .tag` color, line 105 |
| The line between two rows of a list | `#e6ecf4` | `.mails li` border-top, line 109 |
| The lines of a sheet | `#dbe3ed` | `.hours li` border-top, line 112 |
| The hours of the day | `#5a6880` | `.hours span` color, line 114 |
| The call in the calendar | `#2f6fe4` | `.ev` background, line 115 |
| Words of the call in the calendar | `#fff` | `.ev` color, line 115 |
| The edge and shadow of the message to the team | `0 0 0 3u var(--gold), 0 24u 50u -14u rgba(10, 23, 46, 0.5)` | `.alert` box-shadow, line 117 |
| A wire that waits, on dark grounds | `#34507f` (`--edge`) | `narrow form › .net` --wire, line 122 |
| The short light that runs through a wire, on dark grounds | `#fff` | `narrow form › .net` --msg, line 122 |

**`src/components/projects/Handbook.astro`**: Project 5

| What it is for | Colour | Where |
| --- | --- | --- |
| Lines that stand for text | `#d5deea` | `.mini i` background, line 34 |
| The page that is read right now | `#ffc83d` (`--gold`) | `.mini[data-now='look']` background, line 36<br>`.mini[data-now='found']` background, line 38 |
| The lines on the page that is read right now | `#e0a912` | `.mini[data-now='look'] i` background, line 37 |
| The line under the small words at the top of a page | `#dfe5ed` | `.top3` border-bottom, line 41 |
| Small words at the top of a page | `#56627a` | `.top3` color, line 41 |

**`src/components/projects/Telegram.astro`**: Project 6

| What it is for | Colour | Where |
| --- | --- | --- |
| A phone | `#0b1322` | `.phone` background, line 38 |
| Edge and shadow of the phone in project 6 | `0 0 0 1.5u #3b4a66, 0 40u 70u -20u rgba(9, 18, 36, 0.6)` | `.phone` box-shadow, line 38 |
| The ground of a Telegram chat | `#cbdceb` | `.scr` background, line 39 |
| The top and the bottom of a Telegram chat | `#fff` | `.hd` background, line 40<br>`.wr` background, line 50 |
| The small line under a name in a window | `#56627a` | `.hd small` color, line 43 |
| The label with the time in a Telegram chat | `rgba(15, 31, 58, 0.13)` | `.day` background, line 45 |
| The message of the assistant in Telegram | `#fff` | `.tg` background, line 46 |
| The message of the person in Telegram | `#d9f7be` | `.tg.me` background, line 47 |
| The edge of the field in Telegram | `#c9d5e3` | `.wr > .swap` border, line 51 |
| The blue of Telegram: the cursor and the round button | `#2a9fd8` | `.wr > .swap` --caret, line 51<br>`.wr .send` background, line 53 |
| The pale words in an empty field | `#66728a` | `.wr .hint` color, line 52 |
| Headings and names on dark grounds | `#ffffff` (`--white`) | `.clock` color, line 54 |
| What is alive, as a thin line or a small mark on a light surface | `#d99a00` (`--gold-deep`) | `.star` color, line 65 |
| Edge and shadow of the phone in project 6, on phones | `0 0 0 1px rgba(15, 31, 58, 0.1), 0 30u 50u -20u rgba(15, 31, 58, 0.45)` | `narrow form › .phone` box-shadow, line 69 |
| The clock takes the colour of the text next to it | `currentColor` | drawing or markup, line 13 |
| The star takes the colour of its cell | `currentColor` | drawing or markup, line 16 |

**`src/components/projects/Website.astro`**: Project 7

| What it is for | Colour | Where |
| --- | --- | --- |
| Words on the website of the plant shop | `#12372c` | `.site` color, line 41<br>`.scr2` color, line 83 |
| The bar of a browser or a row of tabs | `#dfe6f0` | `.bar` background, line 42 |
| The dots in the bar of the browser | `#b3bfd0` | `.bar i` background, line 43 |
| The field for the address in a browser | `#fff` | `.url` background, line 44 |
| The address in project 7 | `#3f4d66` | `.url` color, line 44 |
| The pale words in an empty field | `#66728a` | `.draft` color, line 45 |
| Words on the publish button | `#fff` | `.pub b` color, line 46 |
| Buttons inside the examples | `#0f1f3a` (`--navy`) | `.p1` background, line 47 |
| What is alive, chosen or comes next: main buttons, the open tab, "You", the way so far | `#ffc83d` (`--gold`) | `.pub .p1[data-now='press']` background, line 48 |
| Words on gold | `#0f1f3a` (`--navy`) | `.pub .p1[data-now='press']` color, line 48 |
| The button when the website is online | `#0b7a57` (`--go`) | `.p2` background, line 49 |
| The white parts of the website of the plant shop | `#fff` | `.page` background, line 50<br>`.three div` background, line 65 |
| The green ground of the website of the plant shop | `#cdebdb` | `.green` background, line 51<br>`.scr2` background, line 83 |
| The button on the website of the plant shop | `#12372c` | `.cta` background, line 59<br>`.scr2 span` background, line 86 |
| Words on the button of the website | `#fff` | `.cta` color, line 59<br>`.scr2 span` color, line 86 |
| The edge of the cards on the website of the plant shop | `#cfe0d6` | `.three div` box-shadow, line 65 |
| The message of a person | `#0f1f3a` (`--navy`) | `.write li` background, line 73 |
| Words in the message of a person | `#fff` | `.write li` color, line 73 |
| A phone | `#0b1322` | `.mobile` background, line 82 |
| Edge and shadow of the phone in project 7 | `0 0 0 1.5u #3b4a66, 0 30u 60u -16u rgba(9, 18, 36, 0.7)` | `.mobile` box-shadow, line 82 |
| The ground of the lily | `#cfe6d6` | drawing or markup, line 7 |
| The warm ground of a plant picture | `#f6d9a6` | drawing or markup, line 7 |
| The cool ground of a plant picture | `#bfd9ea` | drawing or markup, line 7 |
| The ground of the large plant | `#a9d9bd` | drawing or markup, line 22<br>drawing or markup, line 35 |

**`src/components/projects/Showcase.astro`**: Project 8

| What it is for | Colour | Where |
| --- | --- | --- |
| The video call | `#0f1f3a` (`--navy`) | `.call` background, line 39 |
| Headings and names on dark grounds | `#fff` | `.call` color, line 39<br>`.now` color, line 60 |
| The shadow of the video call | `0 40u 80u -24u rgba(80, 52, 0, 0.6)` | `.call` box-shadow, line 39 |
| The inside of a window | `#fff` | `.shared` background, line 40 |
| Words in the examples | `#0f1f3a` (`--ink`) | `.shared` color, line 40<br>`.two .t` color, line 54 |
| Supporting words in windows and on paper | `#44516a` | `.shared` --soft, line 40<br>`.q` color, line 56 |
| A wire that waits, on light surfaces | `#b9c7da` | `.two .net` --wire, line 49 |
| Edge of a step in the live class and in project 8 | `#c3cfde` | `.two .b` box-shadow, line 51 |
| Shadow of a step in the live class and in project 8 | `rgba(10, 23, 46, 0.35)` | `.two .b` box-shadow, line 51 |
| The cursor | `#d99a00` (`--gold-deep`) | `.you` --caret, line 55 |
| The four ideas to choose from | `#e6edf6` | `.you li` background, line 59 |
| A person in the call | `#1a2f55` (`--rise`) | `.people li` background, line 62 |
| Words on gold | `#0f1f3a` (`--navy`) | `.who` color, line 63 |
| The ring around what works right now | `#ffc83d` (`--gold`) | `.spot` box-shadow, line 64 |
| What is alive, chosen or comes next: main buttons, the open tab, "You", the way so far | `#ffc83d` | drawing or markup, line 5 |
| The round sign of Omar | `#9fd8b9` | drawing or markup, line 5 |
| The round sign of Bilal | `#b9d0ee` | drawing or markup, line 5 |
| The round sign of Sara | `#f6b5a2` | drawing or markup, line 5 |
| The round sign of "You" | `#ffffff` | drawing or markup, line 5 |
| Signs take the colour of the text next to them | `currentColor` | drawing or markup, line 21 |

### From beginner to builder in four weeks

**`src/components/sections/Journey.astro`**

| What it is for | Colour | Where |
| --- | --- | --- |
| The darkest ground: the four weeks and the footer | `#0a172e` (`--deep`) | `.journey` background, line 214<br>`.badge` box-shadow, line 226<br>`.chips li` background, line 281<br>`some screens › .live .stage` background, line 456<br>`some screens › .live .track` background, line 489 |
| Words on gold | `#0f1f3a` (`--navy`) | `.you > b, .mind > b` color, line 222<br>`from 67.5em › .rail b` color, line 560 |
| What is alive, chosen or comes next: main buttons, the open tab, "You", the way so far | `#ffc83d` (`--gold`) | `.you > b` background, line 223<br>`.q1 p` background, line 264<br>`.reel b` color, line 428<br>`.rail i::after` background, line 434<br>`.num` color, line 440<br>`from 67.5em › .reel em` color, line 555<br>`from 67.5em › .rail b` background, line 560 |
| The AI | `#fff` | `.mind > b` background, line 224 |
| The shadow of the AI | `0 24u 60u -10u rgba(0, 6, 20, 0.9)` | `.mind > b` box-shadow, line 224 |
| The ring around what works right now | `#ffc83d` (`--gold`) | `.mind .ring` box-shadow, line 225 |
| The tile under a logo | `#fff` | `.badge` background, line 226 |
| Headings and names on dark grounds | `#ffffff` (`--white`) | `.lab` color, line 228 |
| Answers and instructions that lie on the dark ground | `#fff` | `.a1 > *` background, line 265<br>`.chips div` background, line 282 |
| The shadow of an answer | `0 30u 70u -20u rgba(0, 6, 20, 0.8)` | `.a1 > *` box-shadow, line 265 |
| The sign on the label with the source, and the signs in a list of sources | `#0b7a57` (`--go`) | `.a1 li svg` color, line 267 |
| Lines and quiet frames on dark grounds | `#34507f` (`--edge`) | `.chips li` box-shadow, line 281<br>`narrow form › .chips li` box-shadow, line 376<br>`.rail i` background, line 433<br>`from 67.5em › .live .rail li:not(.gone) b` background, line 562 |
| Words on answers and instructions | `#0f1f3a` (`--navy`) | `.chips div` color, line 282 |
| Small words on the instructions | `#44516a` | `.chips small` color, line 283 |
| The tips in the plan for Rome | `#0b7a57` (`--go`) | `.doc li small` color, line 296 |
| A time in the plan that is not known yet | `#b9c7da` | `.time i` background, line 298 |
| The page that is read right now | `#ffc83d` (`--gold`) | `.time b` background, line 299<br>`.docs .paper[data-now='read']` background, line 345 |
| The shadow of the windows on the board of the four weeks | `0 34u 70u -20u rgba(0, 6, 20, 0.85)` | `.win.box` box-shadow, line 303 |
| A marked day in a calendar | `#2f6fe0` | `.month i` background, line 322<br>`narrow form › .dates li` background, line 402 |
| The number of a marked day in a calendar | `#fff` | `.month i.in + span, .done .month i + span, html:not(.live) .month i + span` color, line 324<br>`narrow form › .dates li` color, line 402 |
| The bar of a browser or a row of tabs | `#dfe6f0` | `.bar` background, line 326 |
| The dots in the bar of the browser | `#a9b7cb` | `.bar i` background, line 327 |
| The inside of a window | `#fff` | `.page .help` background, line 335 |
| The shadow of the chat on the website | `0 10u 26u -6u rgba(10, 40, 70, 0.45)` | `.page .help` box-shadow, line 335 |
| The ground of a Telegram chat | `#cbdceb` | `.telew .help` background, line 336 |
| The message of the person in Telegram | `#d9f6c1` | `.telew .me` background, line 337 |
| Words in the message of the person in Telegram | `#0f1f3a` (`--navy`) | `.telew .me` color, line 337 |
| The message of the assistant in Telegram | `#fff` | `.telew .ai` background, line 338 |
| Lines on the three documents | `#ccd7e5` | `.docs .paper i` background, line 343 |
| Lines on a document while it is read | `#a87400` | `.docs .paper[data-now='read'] i` background, line 346 |
| The answer in the chat on the website, on phones | `#fff` | `narrow form › .page .help .ai` background, line 411 |
| Supporting text on dark grounds | `#b7c5db` (`--steel`) | `.weeks .ab` color, line 442<br>`from 67.5em › .live .rail li:not(.gone) b` color, line 562 |
| The ground of the birthday card | `#ffe08a` | drawing or markup, line 126 |
| The hill on the birthday card | `#ffd04f` | drawing or markup, line 126 |
| The birthday card: the branch | `#7b4a2d` | drawing or markup, line 127 |
| The birthday card: the leaves | `#2f8a5c` | drawing or markup, line 128 |
| The birthday card: the tail of the bird | `#1f56b0` | drawing or markup, line 129 |
| The birthday card: the bird | `#3f86e6` | drawing or markup, line 130 |
| The birthday card: its wing | `#1f56b0` | drawing or markup, line 131 |
| The birthday card: its beak | `#ee6546` | drawing or markup, line 132 |
| The birthday card: its eye | `#fff` | drawing or markup, line 132 |
| The birthday card: its pupil | `#0f1f3a` | drawing or markup, line 132 |
| The birthday card: its feet | `#7b4a2d` | drawing or markup, line 133 |
| The website of the swimming school: the sky | `#c9ecf7` | drawing or markup, line 174 |
| The website of the swimming school: the sun | `#ffc83d` | drawing or markup, line 174 |
| The website of the swimming school: light water | `#58b8dc` | drawing or markup, line 174 |
| The website of the swimming school: dark water | `#2f93c4` | drawing or markup, line 174 |

### Every learning day has two parts

**`src/components/sections/LearningDay.astro`**: The recorded lesson (the house with the bell) and the live class.

| What it is for | Colour | Where |
| --- | --- | --- |
| The quiet sections: projects 1, 3, 5 and 7, the lesson, the syllabus, the automation | `#e9eef6` (`--paper`) | `.how` background, line 106 |
| Supporting text (`--soft` of its surroundings) | `#44516a` (`--soft`) | `.say p` color, line 108<br>`.soft2` color, line 166 |
| The wall of the house | `#2d4f86` | `.screen > div` background, line 116<br>drawing or markup, line 24 |
| The shadow of the lesson | `0 40u 90u -30u rgba(10, 23, 46, 0.6)` | `.screen > div` box-shadow, line 116 |
| A wire on the wall that waits | `#46689f` | `.scene .net path` stroke, line 119 |
| What is alive, chosen or comes next: main buttons, the open tab, "You", the way so far | `#ffc83d` (`--gold`) | `.scene .net path.w1` stroke, line 120<br>`.waves circle` stroke, line 121<br>`.peek i` background, line 135<br>`.knob` background, line 142<br>`.title span` background, line 145 |
| The dark sections: top of the page, projects 2, 4 and 6, live class, the agent, How to join | `#0f1f3a` (`--navy`) | `.hole` background, line 131 |
| Headings and names on dark grounds | `#ffffff` (`--white`) | `.peek` color, line 132<br>`.title` color, line 144<br>`.subs` color, line 146 |
| The second person behind the door | `#9ed8bb` | `.peek i:nth-child(2)` background, line 136 |
| The third person behind the door | `#f5b1a0` | `.peek i:nth-child(3)` background, line 137 |
| The door | `#b5452c` | `.door` background, line 138 |
| The edges on the door | `#cf5a3e` | `.door` box-shadow, line 138<br>`.pane.low` box-shadow, line 141 |
| The number on the door | `#ffe2a8` | `.door b` color, line 139 |
| The light in the small window of the door | `#ffd66e` | `.pane` background, line 140 |
| Words on gold | `#0f1f3a` (`--navy`) | `.title span` color, line 145 |
| The ground of the subtitles | `rgba(8, 17, 34, 0.9)` | `.subs span span` background, line 147 |
| The line that shows the time of the lesson | `rgba(8, 17, 34, 0.6)` | `.bar2` background, line 148 |
| The part of the lesson that is over | `#ee6546` (`--coral`) | `.bar2 i` background, line 149 |
| The inside of a window | `#fff` | `.room .cap` background, line 164<br>`.pick, .got` background, line 180 |
| A wire that waits, on light surfaces | `#b9c7da` | `.room .net path` stroke, line 167 |
| A wire that is in use, on light surfaces | `#d99a00` (`--gold-deep`) | `.room .net path.w2` stroke, line 168 |
| The tile of a step | `#fff` | `.b2` background, line 170 |
| Edge of a step in the live class and in project 8 | `#c3cfde` | `.b2` box-shadow, line 170 |
| Shadow of a step in the live class and in project 8 | `rgba(10, 23, 46, 0.35)` | `.b2` box-shadow, line 170<br>`.last[data-now='red']` box-shadow, line 175<br>`.last[data-now='ok']` box-shadow, line 178 |
| What does not work, and the sign "live" | `#d9452b` | `.last[data-now='red']` box-shadow, line 175<br>`.help3` background, line 179<br>`.live-dot` background, line 189<br>`narrow form › .last[data-now='red']` box-shadow, line 208 |
| The round sign "done" | `#1f9d66` (`--ok`) | `.last[data-now='ok']` box-shadow, line 178<br>`narrow form › .last[data-now='ok']` box-shadow, line 209 |
| The "!" on the red sign | `#fff` | `.help3` color, line 179 |
| Edge and shadow of a small window that opens in the class | `0 0 0 1px #cbd6e4, 0 26u 50u -14u rgba(10, 23, 46, 0.5)` | `.pick, .got` box-shadow, line 180 |
| Supporting words in windows and on paper | `#44516a` | `.pick b` color, line 181<br>`.lines b` color, line 193 |
| The field in the small window of the class | `#aebcd0` | `.pick p` box-shadow, line 182 |
| The pale words in this field | `#5b6880` | `.pick .ch` color, line 184 |
| A message in the chat of the class | `#eaf0f8` | `.lines p` background, line 192 |
| The message of the teacher | `#ffedb8` | `.lines .teach` background, line 194 |
| The bricks of the wall | `#3b619d` | drawing or markup, line 25 |
| The pavement | `#182c50` | drawing or markup, line 26 |
| The step in front of the door | `#d5deea` | drawing or markup, line 27 |
| The frames of the window and the door | `#e9eef6` | drawing or markup, line 29<br>drawing or markup, line 37 |
| The dark window | `#14264a` | drawing or markup, line 30 |
| The window with light | `#ffd66e` | drawing or markup, line 32 |
| The cat | `#14264a` | drawing or markup, line 33 |
| The board under the window, and the lamp | `#c3cfde` | drawing or markup, line 35<br>drawing or markup, line 38 |
| The light of the lamp | `#ffe7a8` | drawing or markup, line 39 |
| What is alive, chosen or comes next: main buttons, the open tab, "You", the way so far | `#ffc83d` | drawing or markup, line 39<br>drawing or markup, line 42 |
| The plate of the bell | `#e9eef6` | drawing or markup, line 40 |
| The bell before somebody rings | `#ee6546` | drawing or markup, line 41 |
| The sleeve of the hand | `#ee6546` | drawing or markup, line 49 |
| The hand | `#f7cda9` | drawing or markup, line 49 |

### You learn which tool does which job

**`src/components/sections/Tools.astro`**

| What it is for | Colour | Where |
| --- | --- | --- |
| A line (`--line` of its surroundings) | `#d3dce8` (`--line`) | `.job li::before` box-shadow, line 187 |
| The tile under a logo | `#fff` | `.tile` background, line 189<br>`.spot` background, line 210 |
| Edge and shadow of the tile under a logo | `0 0 0 1px #cdd8e6, 0 8u 18u -8u rgba(10, 23, 46, 0.4)` | `.tile` box-shadow, line 189 |
| The ring around what works right now | `#ffc83d` (`--gold`) | `[data-logos='settled'] .tile[data-now='on']` box-shadow, line 202<br>`.spot[data-now='on']` box-shadow, line 214 |
| The shadow of the tile that works right now | `rgba(10, 23, 46, 0.5)` | `[data-logos='settled'] .tile[data-now='on']` box-shadow, line 202 |
| The dark sections: top of the page, projects 2, 4 and 6, live class, the agent, How to join | `#0f1f3a` (`--navy`) | `.small` background, line 207<br>`from 75em › .channel` background, line 293 |
| The sentences under the tools that wait for their turn | `#5f6c84` | `.live .tell p` color, line 233 |
| Headings and texts on the page | `#0f1f3a` (`--ink`) | `.live .tell :is([data-now='1'] p:nth-child(1), [data-now='2'] p:nth-child(-n + 2), [data-now='3'] p)` color, line 235 |
| Supporting text (`--soft` of its surroundings) | `#44516a` (`--soft`) | `.hint` color, line 242 |
| What is alive, chosen or comes next: main buttons, the open tab, "You", the way so far | `#ffc83d` (`--gold`) | `.tip` background, line 253 |
| Words on gold | `#0f1f3a` (`--navy`) | `.tip` color, line 253 |
| The shadow of the note about a tool | `0 26px 50px -16px rgba(10, 23, 46, 0.55)` | `.tip` box-shadow, line 253 |
| The empty places before the logos land | `#c3cfde` | `from 75em › .job li::before` box-shadow, line 301 |

### All 24 days, one by one

**`src/components/sections/Syllabus.astro`**: The calendar, the weeks and the days. In this file `--edge` is also the name of a size, not of a colour.

| What it is for | Colour | Where |
| --- | --- | --- |
| The quiet sections: projects 1, 3, 5 and 7, the lesson, the syllabus, the automation | `#e9eef6` (`--paper`) | `.syl` background, line 86 |
| Lines on the quiet ground of the syllabus | `#c5d0df` | `.syl` --line, line 86 |
| A sheet of paper | `#fff` | `.calendar ol` background, line 95<br>`.calendar a` background, line 99 |
| The sheets under the calendar, and its shadow | `0 5px 0 -1px #d5dfeb, 0 9px 0 -2px #c3cfde, 0 40px 60px -28px rgba(10, 23, 46, 0.6)` | `.calendar ol` box-shadow, line 95 |
| The strip at the top of the calendar | `#0f1f3a` (`--navy`) | `.strip` background, line 101 |
| The week on the strip of the calendar | `#fff` | `.strip` color, line 101 |
| The day on the strip of the calendar | `#ffc83d` (`--gold`) | `.strip :last-child` color, line 102 |
| The tiles under the logos | `#edf2f8` | `.with i` background, line 105 |
| The line above "You make" | `#d3dce8` | `.makes` border-top, line 108 |
| Supporting text (`--soft` of its surroundings) | `#44516a` (`--soft`) | `.makes small` color, line 109<br>`.wk` color, line 127<br>`.ready` color, line 130<br>`.tech` color, line 140<br>`.d` color, line 147<br>`.more dd` color, line 151<br>`.more .tech :is(dt, dd)` color, line 154 |
| What is alive, chosen or comes next: main buttons, the open tab, "You", the way so far | `#ffc83d` (`--gold`) | `.won` background, line 110<br>`.week.on .no2, html:not(.js) .no2` background, line 137<br>`.day::before` background, line 159<br>`.no2::after` box-shadow, line 163<br>`from 40em › .mini b` background, line 180 |
| The small square with the number of a finished project | `#0f1f3a` (`--navy`) | `.won b` background, line 111 |
| The number in it | `#fff` | `.won b` color, line 111 |
| The rings of the calendar, left side | `#8596b1` | `.rings i` background, line 113 |
| The rings of the calendar, middle | `#e6ecf5` | `.rings i` background, line 113 |
| The rings of the calendar, right side | `#7486a3` | `.rings i` background, line 113 |
| A week that is closed | `#fff` | `.week` background, line 122 |
| The square with the number of a closed week | `#0f1f3a` (`--navy`) | `.no2` background, line 125 |
| The number of a closed week | `#ffc83d` (`--gold`) | `.no2` color, line 125 |
| A week that is open | `#0f1f3a` (`--navy`) | `.week.on, html:not(.js) .week` background, line 135 |
| Words of a week that is open | `#fff` | `.week.on, html:not(.js) .week` color, line 135 |
| Supporting text on dark grounds | `#b7c5db` (`--steel`) | `.week.on > :is(h3, .ready), html:not(.js) .week > :is(h3, .ready)` --soft, line 136 |
| Words on gold | `#0f1f3a` (`--navy`) | `.week.on .no2, html:not(.js) .no2` color, line 137 |
| The ground under the days of an open week | `#fff` | `.panel` background, line 139 |
| Words of the days | `#0f1f3a` (`--ink`) | `.panel` color, line 139<br>`.more .make dd` color, line 152 |
| The lines between the days | `#d3dce8` | `.day` --line, line 142 |

### Questions before you join

**`src/components/sections/Questions.astro`**

| What it is for | Colour | Where |
| --- | --- | --- |
| The quiet sections: projects 1, 3, 5 and 7, the lesson, the syllabus, the automation | `#e9eef6` (`--paper`) | `.half` background, line 105 |
| The dark sections: top of the page, projects 2, 4 and 6, live class, the agent, How to join | `#0f1f3a` (`--navy`) | `.half.dark` background, line 106 |
| Supporting text (`--soft` of its surroundings) | `#44516a` (`--soft`) | `.half p` color, line 108<br>`.answer` color, line 158 |
| The wire of the automation in the questions | `#9fb0c8` | `.half:not(.dark) .net path` stroke, line 112 |
| The tile of a step | `#fff` | `.box > span` background, line 114 |
| Edge and shadow of the three steps in the questions | `0 0 0 1px #c3cfde, 0 18u 34u -14u rgba(10, 23, 46, 0.45)` | `.box > span` box-shadow, line 114 |
| The ring around what works right now | `#ffc83d` (`--gold`) | `.box .ring` box-shadow, line 116<br>`.mind .ring` box-shadow, line 131 |
| The label with the name of a person, in the questions | `#0f1f3a` (`--navy`) | `.half .parcel b` background, line 117 |
| Words on the label with the name of a person | `#fff` | `.half .parcel b` color, line 117 |
| The inside of a window | `#fff` | `.names li` background, line 119 |
| Thin lines in windows and on paper | `#d3dce8` | `.names li` box-shadow, line 119 |
| What is alive, chosen or comes next: main buttons, the open tab, "You", the way so far | `#ffc83d` (`--gold`) | `.ask1 p` background, line 128<br>`.tool[data-now='on']` background, line 135 |
| Words on gold | `#0f1f3a` (`--navy`) | `.ask1 p` color, line 128<br>`.mind` color, line 130<br>`.tool[data-now='on']` color, line 135 |
| Answers and instructions that lie on the dark ground | `#fff` | `.ask2 p` background, line 129 |
| Words on answers and instructions | `#0f1f3a` (`--navy`) | `.ask2 p` color, line 129 |
| The AI | `#fff` | `.mind` background, line 130 |
| A quiet surface that lies on a dark ground | `#1a2f55` (`--rise`) | `.tool` background, line 132 |
| Headings and names on dark grounds | `#fff` | `.tool` color, line 132 |
| The tile under a logo | `#fff` | `.tool :is(img, svg)` background, line 134 |
| Signs on a tile that are not logos | `#0f1f3a` (`--navy`) | `.tool :is(img, svg)` color, line 134 |

### How to join

**`src/components/sections/Join.astro`**

| What it is for | Colour | Where |
| --- | --- | --- |
| The dark sections: top of the page, projects 2, 4 and 6, live class, the agent, How to join | `#0f1f3a` (`--navy`) | `.live .pin` background, line 52 |
| The darkest ground: the four weeks and the footer | `#0a172e` (`--deep`) | `.way` background, line 53 |
| Supporting text on dark grounds | `#b7c5db` (`--steel`) | `.ways` color, line 61<br>`.facts dt` color, line 65 |
| Lines and quiet frames on dark grounds | `#34507f` (`--edge`) | `.facts div` border-top, line 64 |

**`src/components/pictures/Skyline.astro`**: The street with the eight houses.

| What it is for | Colour | Where |
| --- | --- | --- |
| Words in the houses | `#0f1f3a` (`--ink`) | `.street` color, line 67<br>`.tele .q` color, line 154 |
| A house without light | `#1a2f55` (`--rise`) | `.street li` background, line 70 |
| A house with light | `#fff` | `.lit` background, line 71<br>`.auto span` background, line 130<br>`.tele header` background, line 151<br>`.tele p` background, line 153<br>`.shop > svg` border-top, line 167 |
| The sign of a house with light | `#dfe6f0` | `.sign` background, line 73 |
| The sign of a house without light | `#223a66` | `li > .sign` background, line 74 |
| Supporting text on dark grounds | `#b7c5db` (`--steel`) | `li > .sign` color, line 74 |
| The sign of the last house | `#0b7a57` (`--go`) | `.h8 .lit .sign` background, line 75 |
| Words on the sign of the last house | `#fff` | `.h8 .lit .sign` color, line 75 |
| What is alive, chosen or comes next: main buttons, the open tab, "You", the way so far | `#ffc83d` (`--gold`) | `.street::after, .walk::before` background, line 79<br>`.walk > b` background, line 82<br>`.walk i` box-shadow, line 83<br>`.lines b` background, line 114<br>`.launch > svg` background, line 118<br>`.auto::before` background, line 128<br>`.auto::after` border, line 129<br>`.auto span:nth-child(2)` box-shadow, line 131<br>`.book .m` background, line 139 |
| Lines and quiet frames on dark grounds | `#34507f` (`--edge`) | `.street::after` background, line 80 |
| The dark sections: top of the page, projects 2, 4 and 6, live class, the agent, How to join | `#0f1f3a` (`--navy`) | `.walk > b` box-shadow, line 82<br>`narrow form › .walk > b` box-shadow, line 193 |
| Lines that stand for text in the houses | `#d6e0ec` | `.lit i` background, line 105 |
| The second house, which is a page of a library | `#f4f7fb` | `.h2 .lit` background, line 111 |
| Dark parts: a title, a question, the cursor of the last house | `#0f1f3a` (`--navy`) | `.launch p b` background, line 120<br>`.book .q, .tele .q` background, line 144<br>`.own strong` --caret, line 171 |
| The first post | `#0f1f3a` (`--navy`) | `.launch span` background, line 122 |
| The second post | `#f7846a` | `.launch span + span` background, line 123 |
| The third post | `#cdebdb` | `.launch span + span + span` background, line 124 |
| The board in the fourth house | `#f5f8fc` | `.h4 .lit` background, line 126 |
| The dots on the board in the fourth house | `#c7d2e1` | `.h4 .lit` background, line 126 |
| Nothing to see: hidden or see-through | `transparent` | `.h4 .lit` background, line 126<br>`narrow form › .view` -webkit-mask-image, line 189<br>`narrow form › .view` mask-image, line 189 |
| Edge of a step in the fourth house | `#c3cfde` | `.auto span` box-shadow, line 130 |
| Shadow of a step in the fourth house | `rgba(10, 23, 46, 0.3)` | `.auto span` box-shadow, line 130<br>`.auto span:nth-child(2)` box-shadow, line 131 |
| An answer in the fifth house | `#e3ebf5` | `.book p, .tele p` background, line 143 |
| Words on the dark parts of a house | `#fff` | `.book .q, .tele .q` color, line 144 |
| The source of the answer in the fifth house | `#096749` | `.book small` color, line 146 |
| The chat in the sixth house | `#cbdceb` | `.h6 .lit` background, line 149 |
| The message of the person in the sixth house | `#d9f7be` | `.tele .q` background, line 154 |
| The three dots in the sixth house | `#7888a3` | `.think i` background, line 156 |
| The word "online" on the seventh house | `#0b7a57` (`--go`) | `.shop header` color, line 160 |
| The address on the seventh house | `#e6ecf4` | `.shop header i` background, line 161 |
| The green ground of the website of the plant shop | `#cdebdb` | `.shop > div` background, line 162 |
| Words on the website of the plant shop | `#12372c` | `.shop > div` color, line 162 |
| The button on the website of the plant shop | `#12372c` | `.shop em` background, line 164 |
| Words on the button of the website | `#fff` | `.shop em` color, line 164 |
| The last house: your own idea | `#ffc83d` (`--gold`) | `.h8 .lit` background, line 169 |
| The lines of the plan on the last house | `#b27f00` | `.own path` stroke, line 173 |
| Only a mask: what is black stays visible | `#000` | `narrow form › .view` -webkit-mask-image, line 189<br>`narrow form › .view` mask-image, line 189 |
| The breakfast box in the third house | `#fff` | drawing or markup, line 47 |
| Its shaded rim | `#efe6d8` | drawing or markup, line 47 |
| The bread | `#c97b2e` | drawing or markup, line 47 |
| The lines on the bread | `#9c5d20` | drawing or markup, line 47 |
| The cup | `#ee6546` | drawing or markup, line 47 |
| The handle of the cup | `#ee6546` | drawing or markup, line 47 |
| Ground of the plant picture on the seventh house, green | `#b5dfc8` | drawing or markup, line 53 |
| Ground of the plant picture on the seventh house, warm | `#f7dfae` | drawing or markup, line 53 |
| Ground of the plant picture on the seventh house, cool | `#bcd8ec` | drawing or markup, line 53 |

### Small drawings

**`src/components/pictures/Icon.astro`**

| What it is for | Colour | Where |
| --- | --- | --- |
| Signs take the colour of the text next to them | `currentColor` | drawing or markup, line 4<br>drawing or markup, line 14 |

**`src/components/pictures/Plant.astro`**: The three plants of the plant shop.

| What it is for | Colour | Where |
| --- | --- | --- |
| The ground, when no other is given | `#dfeadf` | drawing or markup, line 4 |
| The light table: white with an opacity of .45 on the ground | `#fff` | drawing or markup, line 7 |
| Stems and dark leaves of the lily | `#2f6b4a` | drawing or markup, line 8 |
| Light leaves of the lily | `#3c8560` | drawing or markup, line 8 |
| The flower of the lily | `#fff` | drawing or markup, line 8 |
| The inside of the flower | `#e9b949` | drawing or markup, line 8 |
| The cactus | `#3c8560` | drawing or markup, line 9 |
| Its spines | `#dcefe0` | drawing or markup, line 9 |
| Its flower | `#e8745a` | drawing or markup, line 9 |
| The leaves of the fern | `#3c8560` | drawing or markup, line 10 |
| The pot | `#c96f4a` | drawing or markup, line 11 |
| The rim of the pot | `#b25f3d` | drawing or markup, line 11 |

**`src/components/pictures/Work.astro`**: The three finished projects on the website in the fourth example.

| What it is for | Colour | Where |
| --- | --- | --- |
| "Handbook assistant": the ground | `#12372c` | drawing or markup, line 7 |
| "Handbook assistant": the question | `#8fd3ad` | drawing or markup, line 7 |
| "Handbook assistant": the answer | `#fff` | drawing or markup, line 7 |
| "Handbook assistant": lines of text (opacity .35) | `#12372c` | drawing or markup, line 7 |
| "Request automation": the ground | `#d7ece1` | drawing or markup, line 8 |
| "Request automation": the wire | `#2b8a63` | drawing or markup, line 8 |
| "Request automation": the steps | `#fff` | drawing or markup, line 8 |
| "Request automation": the edges of the steps | `#2b8a63` | drawing or markup, line 8 |
| "Request automation": the signs on the steps | `#12372c` | drawing or markup, line 8 |
| "Bakery launch kit": the ground | `#ffc83d` | drawing or markup, line 9 |
| "Bakery launch kit": the papers | `#fff` | drawing or markup, line 9 |
| "Bakery launch kit": the red picture | `#ee6546` | drawing or markup, line 9 |
| "Bakery launch kit": lines of text | `#12372c` | drawing or markup, line 9 |
| "Bakery launch kit": the dark card | `#12372c` | drawing or markup, line 9 |
| "Bakery launch kit": the line on it | `#8fd3ad` | drawing or markup, line 9 |

### Paper

**`src/styles/print.css`**: When a visitor prints the page.

| What it is for | Colour | Where |
| --- | --- | --- |
| Supporting text that stands on dark grounds on the screen | `#44516a` | `on paper › :root:root` --steel, line 8 |
| All words of the dark parts and of the weeks | `#0f1f3a` (`--ink`) | `on paper › .dark, .week` color, line 17 |
| Their supporting text | `#44516a` | `on paper › .dark, .week` --soft, line 17 |
| Their lines | `#d3dce8` | `on paper › .dark, .week` --line, line 17 |
| The name in the header | `#0f1f3a` (`--ink`) | `on paper › .top .brand` color, line 24 |

**`scripts/plan.css`**: The PDF with the 4-week plan.

| What it is for | Colour | Where |
| --- | --- | --- |
| The box at the top of the plan | `#0f1f3a` (`--navy`) | `#syllabus .paper-top` background, line 16 |
| Its words | `#fff` | `#syllabus .paper-top` color, line 16<br>`#syllabus .week > h3 > button` color, line 27 |
| The line "AI Agents & Automation" | `#ffc83d` (`--gold`) | `#syllabus .paper-top .nv + span` color, line 20 |
| The sentence in the box | `#b7c5db` (`--steel`) | `#syllabus .lead` color, line 22 |
| The words of a week | `#0f1f3a` (`--ink`) | `#syllabus .week` color, line 25 |
| The title of a week | `#0f1f3a` (`--navy`) | `#syllabus .week > h3 > button` background, line 27 |
| The square with the number of the week | `#ffc83d` (`--gold`) | `#syllabus .no2` background, line 29 |
| The number in it | `#0f1f3a` (`--navy`) | `#syllabus .no2` color, line 29 |
| The words "Week 1" | `#b7c5db` (`--steel`) | `#syllabus .wk` color, line 31 |
| The box under the title of a week | `#0f1f3a` (`--navy`) | `#syllabus .about > p:first-child` background, line 34 |
| Its words | `#dbe4f0` | `#syllabus .about > p:first-child` color, line 34 |
| The names of the tools | `#0f1f3a` (`--ink`) | `#syllabus .logos span` color, line 36 |
| The line under a day | `1px solid var(--line)` | `#syllabus .day:not(.words)` border-bottom, line 50 |
| The line above the first day | `1px solid var(--line)` | `#syllabus .words + .day` border-top, line 51 |
| The words "Day 1" | `#0f1f3a` (`--ink`) | `#syllabus .d` color, line 55 |

**`scripts/make-files.mjs`**: The bottom line of the PDF, and the link picture.

| What it is for | Colour | Where |
| --- | --- | --- |
| The small words at the bottom of every page of the PDF | `#44516a` | drawing or markup, line 59 |
| The words on the link picture | `#fff` | drawing or markup, line 74 |
