# DESIGN.md

The design rules for the NeuralVarsity "AI Agents & Automation" website.
Read this before changing how anything looks, moves or sounds.

## The brief

**Subject:** a 4-week online program that takes a complete beginner from a first AI chat to building automations, AI assistants and a published app. 24 learning days. Each day is a recorded lesson, then a live class where students build.

**Visitor:** a beginner who does not write code, often on a phone. Also working people and parents.

**Main job:** within 5 seconds a visitor knows what the program is, who it is for and what to click next. A little later they say: "I want to build that."

## The idea: the workshop is running

The program teaches AI agents and automation, so the website shows them at work. Messages arrive, an AI types its answer, data runs from app to app, tasks get done, a website goes online. **Every movement on the page is real work by a real example.** If something moves and does no work, it does not belong here.

The look comes from the crest: its circuit lines became **wires**, straight and with 45-degree corners. Gold means that something is alive in them.

## Colours

The website has two themes. Only their colours are different. One line in `src/theme.config.ts` says which theme is active.

| Theme | In one sentence | Everything about it |
| --- | --- | --- |
| `dark-premium` (active) | A lecture hall at night: the green of a school board, dark wood, chalk, and the light of a brass lamp | `DARK_PREMIUM_THEME.md` |
| `original` | White, pale blue and navy grounds that take turns, and one gold | `ORIGINAL_COLOR_PALETTE.md` |

| Job | Dark Premium | Original |
| --- | --- | --- |
| The ground of the page | Night `#07120e` | White `#ffffff` |
| The dark parts (`.dark`) | Board `#0a3225` | Navy `#0f1f3a` |
| The quiet parts: the learning day, the syllabus, some of the projects | Wood `#281d18` | Paper `#e9eef6` |
| The darkest ground: the four weeks and the footer | Midnight `#030806` | Deep `#0a172e` |
| Headings and text on the page | Chalk `#f5f0e4` | Ink `#0f1f3a` |
| Supporting text, on the page and on the dark parts | `#bab3a8`, `#adc4b8` | `#44516a`, `#b7c5db` |
| What is alive: moving data, the next step, a marked line | Brass `#efc262` | Gold `#ffc83d` |
| A step that worked | Jade `#3d9e71` | Green `#1f9d66` |
| Something is crossed out, wrong or needs help | Coral `#e57157` | Coral `#ee6546` |
| The windows in the examples, and the paper in them | `#171e1b`, `#f4ead7` | `#ffffff`, `#ffffff` |

In every theme:

- **Gold is a signal, not decoration.** The gold button is always the next step. Two large gold areas are allowed: "This is Day 1" and project 8, the student's own project. In the dark theme, brass does this job.
- The grounds take turns, so the page has a rhythm. Two parts beside each other never have the same ground.
- Text has a contrast of at least 4.5 to its ground, large text and signs at least 3. A colour is never the only sign: there is also a tick, a word or a line.
- The other colours come from the example apps and the real tool logos. Known things keep their known colours.
- Colours are only in `src/themes/`. Everywhere else, a style names a role, such as `var(--c-win)`, "the inside of a window". Only drawings, such as the plants, and the styles for paper have colours of their own.

In the dark theme:

- Programs are dark, and real things are light: paper, notes, posts, the calendar, a customer's website, a house with light. So people see the result first.
- Depth comes from a thin edge of light and a short shadow. Long shadows can't be seen on a dark ground.
- Every logo lies on a small light tile, because some logos are black.

In the original theme:

- White text on green needs `--go`, not `--ok`. Text on gold is navy.

## Type

| Face | Role | Why this one |
| --- | --- | --- |
| Poppins ExtraBold | The name NeuralVarsity, nowhere else | Brand rule |
| Schibsted Grotesk | Everything else | A clear newspaper face. Its capital I has bars, so "AI" can't be read as "Al" |

- Large and tight. The main title grows to 104px, titles of parts from 38 to 92px, titles of projects to about 64px.
- Text is 18px on phones and up to 22px on large screens. In the examples, words that visitors should read are about as large as the text around them, and no word is ever smaller than 10px. If the wide form of an example gets too small, it takes the narrow form.
- Words with a hyphen, "Day 17", "8:30 pm" and prices stay on one line. Program text goes through `<Text of={...} />`, which takes care of this.

## Layout

- **The website is one page.** The menu and the links go to a part of it. Never move the projects, the syllabus or anything else to a page of its own.
- Parts use the full width, up to 1760px plus the margins. On screens wider than 2000px everything grows with the screen, so nothing looks small or lost.
- Every part has its own layout and its own idea of movement. Two parts never share one.
- **What belongs together is seen together.** On every screen there is a place to stop where the title, the words and the complete example are visible at the same time, from the first to the last moment of the film. So the layout looks at the height of the screen, not only at its width. When there is too little room, first take away empty space, then make the example a little smaller. Never cut something off, hide it, or make its words smaller than 10px.
- Only long lists go on below the screen: the 24 days, the collection of tools and the answers to the questions.
- A plus sign stands only in the syllabus and in the questions. Everything else is on the page without a click.
- Say each thing once. A project and the days on which students build it link to each other, so neither repeats the other.
- Layouts change at 640px (`40em`), 736px (`46em`, the full menu), 768px (`48em`, the hero), 1080px (`67.5em`, the computer layout) and 1200px (`75em`, the wide board of tools).
- **A phone on its side** is wide but very low, so nothing can stand above each other. It has layouts of its own: the text stands beside the example, and the bar and the title of the page are smaller. The main button is on the first screen here too.

### The parts, in the order of a visitor's questions

| Part | Ground: Dark Premium | Ground: Original | What moves by itself | What the scroll does |
| --- | --- | --- | --- | --- |
| The top: what is this? | Board | Navy | Four examples run in one large room. The view travels along the wire from one to the next, steps back, shows all four and starts again. It never ends | |
| You can start from zero: is it for me? | Night, brass | White, gold | Day 1: five small tasks in a real chat | Crosses out what nobody needs and marks what you need |
| What you will build | Wood, board and brass in turns | Paper, navy and gold in turns | All eight projects run. Each has its own film | A wire runs down beside the projects and switches each one on |
| From beginner to builder | Midnight | Deep | One board, where the visitor's own work grows | The week changes, and the board grows with it. Only the text of this week is on the screen |
| Every learning day has two parts | Wood, then board | Paper, then navy | The lesson, then the class where a student fixes a mistake | The door of the lesson opens, and the page goes through it into the class |
| You learn which tool does which job | Night, board | White, navy | Tools work together in three small jobs | A pile of 24 tools sorts itself |
| All 24 days | Wood | Paper | A page-a-day calendar turns and marks the day in the list | |
| Questions | Night with wood and board | White, navy | An automation and an AI agent work side by side | |
| How to join | Board | Navy | Nothing goes on by itself here: the visitor leads "You" | "You" walk past eight projects that grow like houses in a street, and end up on the roof of the last one. One scroll brings one project, and scrolling up takes it back. On a phone, the view travels along the street with "You" |
| The end | Midnight | Deep | | The name, as wide as the page |

## The hero

- It fills the first screen. The live examples are the star. They are large and complete, and only the quiet shapes behind them run off the edges of the screen. They have three depths: far shapes, the windows and near details, which move at different speeds.
- Title, program name, who it is for and the gold button stand above the examples, all in view. No layout with text on the left and a small picture on the right.
- The page opens with all four finished examples, like a wall of screens. Then the view goes into the first one.
- The names above the examples are buttons. A finger or the mouse can also pull the examples to the side.
- The view only travels to a neighbour, so two examples can never lie on each other, however fast somebody clicks.

## The examples

They are made of HTML, not image files, so they stay sharp, light and easy to correct. The system is in `src/styles/pictures.css`.

- Each project is a small story with a beginning and an end: somebody asks, the AI works, there is a result.
- Every example has a wide form and a narrow form for phones. The narrow form is **designed on its own**: fewer windows, one thing at a time, larger text. It is not a smaller copy.
- Use small, believable examples: a staff handbook, a plant shop, a swimming school. People have first names only. All numbers in one example must agree.
- Give an example `role="img"` and an `aria-label` that starts with "Example:" and tells the whole story.
- The footer says that people, messages and documents are examples. Never show an example as a real student or a real result.

## Movement

- **It starts by itself.** Every part shows meaningful movement without a click. A click only gives more control: it chooses an example, a week or a day, or switches a project off.
- **It loops.** At the end everything fades together, and the example starts again. The first picture is never empty (`data-first`).
- **There is one exception: the street in "How to join".** It is the visitor's own way, so it waits for the visitor. One scroll brings one project, time brings none, and it never starts again.
- **Whatever stays on the screen while the page moves must leave time to read.** Nothing slides over a text before the visitor could read all its lines.
- **Old leaves first.** When something changes in one place, the old thing is gone before the new one arrives: about 0.2 seconds out, then in. The delay is always on the thing that arrives. Two texts never lie on each other.
- **The scroll starts things, but never holds the page.** A visitor can stop anywhere. What the scroll started then goes to its end by itself, so nobody meets a half open door.
- Only `transform`, `opacity` and drawn lines move, so it stays smooth. Answers to a click take less than 0.3 seconds. Movements start fast and end softly (`--out`), never the other way round. A button gives in a little when it is pressed.
- Hover effects are only for a mouse. A finger gets an answer when it presses.
- Sections do not fade in. Cards do not lift on hover.
- An example rests when it is off the screen. The button with the two lines in the bar stops all movement.
- Visitors who ask their device for less motion see the finished pictures at once, and nothing moves. Without JavaScript, everything is there too, and everything is open.

## Words

- Simple, friendly English in short sentences. Speak to "you".
- The everyday title comes first ("Let AI answer from your own documents"). The technical name comes second ("Topic name: What is RAG? …") and only inside an opened week or day.
- Explain a technical word where it first appears.
- A button says what happens: "Download the 4-week plan". The same action always has the same name: "How to join".

## Brand

- The name is always `<span class="nv" translate="no">NeuralVarsity</span>`.
- The crest is never changed, cropped or put in a box. It lies directly on a dark ground, in every theme.

## No AI slop

Do not add any of these:

- purple or blue gradients, gradient text, neon glow, glass effects, floating blobs, random particles or pictures of robots
- rows of identical rounded cards with icons, or emojis as icons
- small capital-letter labels above titles, dots between words, arrows after links, or 01 / 02 / 03 on things that have no order
- one coloured or italic word in a title
- stock photos, invented people, reviews, numbers, partners or badges
- empty marketing words such as "unlock", "transform", "supercharge" or "in today's fast-paced world"

## What did not work before

- **The first version** had a big "NV" with 24 dots, a paper colour for each week, thick black lines and a different exercise in every section. The 24 days were repeated many times. It felt like a workbook and visitors had to work it out.
- **The second version** had the projects and the syllabus on pages of their own. The website must be one page.
- **The third version** was calm and clear, but it did not feel alive. One small animation played once. The content was narrow, the examples were small, everything was white and pale blue, and projects, days and questions were all lists with plus signs.
