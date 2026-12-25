# DESIGN.md

The design rules for the NeuralVarsity "AI Agents & Automation" website.
Read this before changing how anything looks, moves or sounds.

## The brief

**Subject:** A 4-week online program that takes a complete beginner from a first AI chat to building automations, AI agents and a published app. 24 learning days. Each day is a recorded lesson, then a live class where students build.

**Visitor:** A beginner who does not write code, often on a phone. Also their parents, and working professionals.

**Main job:** Help them understand the program, trust it and want to join.

## The idea: one ink, four papers

The NeuralVarsity crest is printed in one navy ink. Schools print handouts the same way: one ink, on coloured paper, so you can tell them apart at a glance. The whole site follows that rule.

- Everything drawn or written is in the crest's navy.
- Each week of the program has its own paper colour. That colour means that week everywhere: on the map, in the week's section, on its projects.
- White is for the parts that belong to the whole program.

## The one memorable element

**The NV map.** In the crest, the letters N and V are drawn as lines with dots on them. On the site those two letters are cut out large, and the line inside them has 24 dots: one for each learning day. N holds weeks 1 and 2. V holds weeks 3 and 4. Day 1 is at the foot of the N. Day 24 is at the top of the V.

The letters keep the crest's slanted feet and its white inner outline. A round dot is a learning day. A square is a day on which a project is finished. Everything around the map stays quiet.

The same line and dots come back wherever something travels: in the automation, in the AI agent, in the message of Week 3 and in the two parts of a learning day.

## Colours

| Name | Value | Used for |
| --- | --- | --- |
| Crest navy | `#0F1F3A` | All text, lines, solid areas. Sampled from the crest |
| White | `#FFFFFF` | The page, and loose sheets lying on coloured paper |
| Yellow paper | `#FBE07E` | Week 1 only |
| Pink paper | `#F7C2C9` | Week 2 only |
| Green paper | `#BBDFB6` | Week 3 only |
| Blue paper | `#B1D6EE` | Week 4 only |

There is no separate accent colour. If something needs to stand out, make it solid navy.
Softer navy (`#3A4965`) is allowed for secondary text. Never use grey.

## Type

| Face | Role | Why this one |
| --- | --- | --- |
| Poppins ExtraBold | The name NeuralVarsity, nowhere else | Brand rule |
| Besley (Clarendon) | Headings, day numbers | Clarendons are the sturdy faces of school books and certificates. The round ends of its letters look like the dots on the crest's lines |
| Atkinson Hyperlegible Next | Reading text, buttons, labels | Made by the Braille Institute so that similar letters are easy to tell apart. Many visitors are on small screens and meeting words like n8n and RAG for the first time |

Body text is 17px on phones and 18px on computers. Nothing is smaller than 15px, except the numbers inside the map's dots.

Words with a hyphen, and the phrase "To be announced", stay on one line. Program text goes through `<Text of={...} />`, which takes care of this. Titles get `title` as well: then none of them ends with one short, lonely word.

## Layout

- Left aligned. Content is at most 1240px wide, and nothing leaves its column.
- On a computer the first screen has one strict grid: the headline is as wide as the map, and the text starts where the day sheet starts.
- A week is one full-width field of its paper colour.
- Corners are square on sheets and sections, and only slightly eased on buttons. Dots are round.
- No drop shadows. A white sheet on coloured paper is already separate.
- Lines are 2px or thicker, like the crest. No hairlines.
- Each week's exercise has its own shape, because each teaches a different thing: two sheets to compare, a prompt to complete, a line to follow, a book to look things up in.
- Breakpoints are written in em. A visitor with larger text in their browser then gets the roomier phone layout sooner.
- The project drawings look at the room they have, not at the size of the window (`@container`). The letters in them are never smaller than 14px.

The parts that belong to the whole program each borrow something from the program:

| Part | What it looks like | Why |
| --- | --- | --- |
| The day sheet beside the map | A page of a tear-off calendar. The Back and Next day buttons are at the top | You turn the days one by one, and the buttons never move |
| New words | A dictionary: the word first, then its meaning | Beginners meet about four new words a week |
| Projects | A drawing of each finished thing: a toolkit page, an index card, a folder, a chat | It shows what you make. An icon would not |
| Tools | A school timetable: one row for each tool, one column for each week | You see when you need a tool, and what it costs |
| Questions | Every answer names its source, marked in the colour of its week | The assistant that students build on Day 21 does the same |
| Joining | A framed notice, and 24 dots that fill in as you try the exercises | The visitor sees how much of the program they have already met |

On phones, the handbook is one page and not two, and the parts of a prompt sit in one strip. The question and its answer then fit on one screen.

`plan.html` is the whole plan on paper. The PDF is made from it, so the two always match.

## Motion

- One planned moment: the line on the NV map draws itself from Day 1 to Day 24 when the page opens.
- After that, things move only when the visitor does something, and the movement shows what happened. A name travels from step to step. A pen circles the mistake.
- Nothing fades in on scroll. Nothing lifts on hover.
- Explaining movement is slow enough to follow (0.7 to 1 second a step). Buttons answer in under 200ms.
- Jumping to a section glides the last part of the way. It never rushes past the whole page.
- After a tap, the answer is on the screen. If it is not, the page moves once, calmly, and only as far as needed (`reveal` and `follow` in `src/scripts/ui.ts`). It never moves against a visitor who is scrolling.
- Nothing jumps. Where texts take turns, every version lies in the same place unseen, so the longest one holds the space (the `.room` class). A button that people press again and again stays under the finger.
- When a phone is turned, the drawn lines move with the steps they connect.
- With "reduce motion" switched on, results appear at once with no movement.

## Voice

Simple, friendly English. Short sentences. Say what students learn, build and get. Explain every technical word where it first appears. Talk to "you".

Buttons say what happens: "Run the agent", "Next day", "Copy this prompt". Write "choose" and not "tap" or "click", because some visitors use a finger and some use a mouse or a keyboard.

## Facts

Every fact comes from the syllabus, the projects plan or NeuralVarsity directly. If something is not known, it says "To be announced". Sample content (a notice, an enquiry, a handbook) is labelled as an example.

Never publish trainer names, trainer scripts, lesson timings or planning notes.

## Everyone can use it

- Everything works with a keyboard, and every change is announced to screen readers.
- Colour is never the only sign: a week always has its number, a chosen tool is also in bold, and a table cell also says "Yes".
- Text can be made twice as large without scrolling sideways.
- In high-contrast mode the visitor's own two colours take the place of ink and paper.
- The site has light colours only, because paper is light. Browsers that darken pages by themselves are asked not to.
- Without scripts, everything can still be read.

## Never

- Gradients, glows, glass, blobs, textures
- A row of same-size cards with icons
- Small labels in capital letters above headings
- One headline word in another colour
- Emojis or stock photos
- Made-up reviews, numbers, logos or badges
- A paper colour used for anything but its week
- The crest recoloured, cropped, redrawn or put in a white box

## The test

If a different course could use this page by changing the name and logo, it is wrong. Redo it.
