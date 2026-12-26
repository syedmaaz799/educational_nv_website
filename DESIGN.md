# DESIGN.md

The design rules for the NeuralVarsity "AI Agents & Automation" website.
Read this before changing how anything looks, moves or sounds.

## The brief

**Subject:** a 4-week online program that takes a complete beginner from a first AI chat to building automations, AI assistants and a published app. 24 learning days. Each day is a recorded lesson, then a live class where students build.

**Visitor:** a beginner who does not write code, often on a phone. Also working people and parents.

**Main job:** within 5 seconds a visitor can say what the program is, who it is for, what they will be able to do and what to click next.

## The idea: show the real thing

The site is calm and light. The colour and the detail are in the pictures, because the pictures show what students build: an automation with its boxes, the chat that people use, the sheet it fills, the website that goes online.

A beginner can't imagine an "AI agent". A beginner understands two windows side by side: **what you build** and **what people see and use**. This pair is the one memorable thing on the site. It comes back in most of the pictures. Everything around it stays quiet.

## Colours

| Name | Value | Used for |
| --- | --- | --- |
| Navy (`--ink`) | `#0F1F3A` | Headings and text, and the "How to join" part. Taken from the crest |
| Soft navy (`--soft`) | `#44516A` | Second text |
| White | `#FFFFFF` | The page |
| Mist (`--mist`) | `#F4F7FB` | Every second section, so that sections are easy to tell apart |
| Stage (`--stage`) | `#E2E9F2` | The ground behind every picture, and nothing else |
| Line (`--line`) | `#DCE3EC` | Thin lines between rows |
| Green (`--go`) | `#0B7A57` | The one accent: the next step, and a step that worked |

- Green is for the "How to join" button, the part of the page you are in, week numbers, and ticks. Do not use it as decoration.
- Weeks do not have their own colours. Never use a coloured background for a section.
- Other colours appear only inside the pictures and in the real tool logos.

## Type

| Face | Role | Why this one |
| --- | --- | --- |
| Poppins ExtraBold | The name NeuralVarsity, nowhere else | Brand rule |
| Schibsted Grotesk | Everything else | A clear newspaper face. Its capital I has bars, so "AI" can't be read as "Al" |

- Main title 37 to 56px, section titles 30 to 40px, row titles 19 to 21px, text 17px on phones and 18px on computers.
- Nothing outside the pictures is smaller than 16px.
- Words with a hyphen, "Day 17", "8:30 pm" and prices stay on one line. Program text goes through `<Text of={...} />`, which takes care of this.

## Layout

- **The website is one page.** The menu and the links go to a part of it. Never move the projects, the syllabus or anything else to a page of its own.
- One page with everything in it can easily feel long. So it shows a summary, and the details open in place: a project opens its example, a week opens its days, a day opens its details.
- Left aligned, at most 1216px wide. On a computer there are two columns: 392px for the title and its button, and the rest for the content.
- In "What you will build" the list is on the left and the example of the open project stays beside it. On a smaller screen the example is under its title.
- The two-column layout starts at 1080px (`67.5em`). Below that, parts stand one under the other. Other steps are 640px (`40em`), 768px (`48em`) and 1280px (`80em`).
- A list is rows with thin lines, not a grid of cards.
- The page answers questions in this order: What is it? Is it for me? What will I be able to do? What will I build? How does it work? What will I learn? How do I join?
- One message and one main action for each section. Say each thing once. A project and the days on which students build it link to each other, so neither repeats the other.

## The pictures

They are made of HTML, not image files, so they stay sharp, light and easy to correct. The system is in `src/styles/pictures.css`.

- Sizes inside a picture use the unit `u`, for example `14u`. The builder changes it, so the whole picture grows and shrinks like a photo.
- Every picture has a wide form and a narrow form (350 units) in which the windows stand one under the other. Check both.
- Use the shared parts: `.win` (a window), `.canvas` and `.node` (an automation), `.chat`, `.msg` and `.src` (a chat), `.sheet` (a table), `.phone`.
- One or two short labels (`.say`) tell a beginner what they see, such as "You write this" and "You get this". A label never lies on a window.
- Use small, believable examples: a staff handbook, a plant shop, a student's home page. People have first names only. Every number in one picture must agree with the others.
- Give the picture `role="img"` and an `aria-label` that starts with "Example:" and describes it.
- The footer says that people, messages and documents are examples. Never show an example as a real student or a real result.

## Interaction: one pattern

There is one thing to learn: **a row with a plus opens when you click its title.** The projects, the weeks, the days and the questions all work like this.

- Three groups on the page: projects, syllabus, questions. Do not add a fourth. No typing, dragging or guessing.
- Visitors who open nothing must still understand everything. The titles say what each thing is, and each week has one sentence that is always visible.
- The title that was clicked stays where it is, and the answer is on the screen.
- A link to something closed opens it, and the Back button returns to the line the visitor was reading.
- The browser's own search (Ctrl+F) also finds text in closed rows and opens them, in browsers that can do this.
- Without JavaScript, everything is open.

## Motion

- The picture at the top tells its story once: a question comes in, the assistant reads, the answer goes out. It is the only movement that starts by itself. The picture of project 4 does the same when a visitor opens it.
- Everything else is an answer to a click, takes less than 0.35 seconds and only shows what changed.
- Sections do not fade in. Rows and pictures do not lift on hover.
- Visitors who ask their device for less motion see the finished state at once.

## Words

- Simple, friendly English in short sentences. Speak to "you".
- The everyday title comes first ("Let AI answer from your own documents"). The technical name comes second ("Topic name: What is RAG? …") and only inside an opened week or day.
- Explain a technical word where it first appears.
- A button says what happens: "Download the 4-week plan". The same action always has the same name: "How to join".

## Brand

- The name is always `<span class="nv" translate="no">NeuralVarsity</span>`.
- The crest is never changed, cropped, recoloured or put in a box.

## No AI slop

Do not add any of these:

- purple or blue gradients, gradient text, neon glow, glass effects or floating blobs
- rows of identical rounded cards with icons, or emojis as icons
- small capital-letter labels above titles, dots between words, arrows after links, or 01 / 02 / 03 on things that have no order
- one coloured or italic word in a title
- stock photos, invented people, reviews, numbers, partners or badges
- empty marketing words such as "unlock", "transform", "supercharge" or "in today's fast-paced world"

## What did not work before

- **The first version** had a big "NV" with 24 dots, a paper colour for each week, huge letters, thick black lines and a different exercise in every section. The 24 days were repeated many times. It felt like a workbook and visitors had to work it out. Do not bring any of that back.
- **The second version** had the projects and the syllabus on pages of their own. The website must be one page.
