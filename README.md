# NeuralVarsity: AI Agents & Automation

The website for the 4-week AI Agents & Automation program. It is **one page**. Visitors scroll through it, and the menu brings them to a part of it.

| Part of the page | What it says | What visitors see |
| --- | --- | --- |
| The top | What the program is, who it is for and what to click next | Four examples that run in an endless loop: one answers customers, one knows your documents, one finds jobs, one puts a website online |
| You can start from zero | Who the program is for, and what a student needs | The five small tasks of Day 1 in a live chat |
| What you will build (`#projects`) | All 8 projects, with a panel for the details of each one | A wire switches on one project after the other, and every project runs |
| From beginner to builder in four weeks (`#journey`) | What a student can do after each week | One board that grows from a first question to the student's own assistant |
| Every learning day has two parts (`#how`) | The recorded lesson, then the live class | The door of the lesson opens into the class |
| You learn which tool does which job (`#tools`) | The 24 tools, sorted by what they do | A pile of tools sorts itself, and then the tools work together |
| All 24 days, one by one (`#syllabus`) | The full syllabus. A week opens and shows its 6 days, and a day opens and shows its details | A page-a-day calendar that turns |
| Questions before you join (`#questions`) | The difference between an automation and an AI agent, and short answers | Both of them at work, side by side |
| How to join (`#join`) | The next step, and the dates and the price when you have filled them in | A street with the eight projects. Every scroll leads the visitor to the next one |

There is one more small file, `404.html`. It is only the message for people who type a wrong address, with a button that brings them to the page.

It is a frontend only. There is no server, no database, no tracking and no login.

## See the website on your laptop

You need [Node.js](https://nodejs.org), version 22.23.4 or newer. The version marked "LTS" on that page is fine.

Open a terminal in the project folder and run:

```bash
npm install
```

```bash
npm run dev
```

Open the address it prints, for example `http://localhost:4321`. The page updates while you edit.

`npm install` may print a message about "vulnerabilities". They are in tools that only run on your computer while the site is being built. Nothing of them is in the finished website. Please don't run `npm audit fix --force`: it installs an old version of Astro, and the site may stop building.

**If nothing moves:** your computer or phone may ask websites for less motion. Then the website shows finished pictures on purpose. On Windows the setting is called "Animation effects", on Apple and Android devices "Reduce motion" or "Remove animations". Also look at the button with two lines beside the menu: it stops all movement, and one more click starts it again.

## Fill in the missing details

Open **`src/settings.ts`**. It is the only file you need for this.

1. Replace `null` with your text in quotes. For example: `price: 'Rs. 15,000',`
2. Save the file and build the site again.

What happens then:

- **`joinLink`** puts a "Join the program" button in the "How to join" part. Without it, visitors can only download the plan. If you have no form yet, fill in `whatsapp`, `contactEmail` or `phone`, and the button opens that instead.
- **`startDate`**, **`classTimes`** and **`price`** appear beside that button. The sentence "We are still setting the start date, the class times and the price" becomes shorter by itself and disappears when nothing is missing.
- All other details stay hidden until you fill them in. Some of them also add a question to "Questions before you join".
- **`siteUrl`** is your web address. With it, a shared link shows a picture on WhatsApp and social media.

## Change the lessons or projects

All of that text is in **`src/data/program.ts`**. The page and the PDF read from it. After a change, build the site and make the PDF again (see below).

The words inside the moving examples are in the example itself, for instance in `src/components/projects/Website.astro`. If you change them, also change the sentence behind `aria-label` in the same file. It tells the example to people who can't see it.

## Choose the colours

The website has two themes: `dark-premium` and `original`, the look it had before. One line in **`src/theme.config.ts`** decides:

```ts
export const activeTheme: ThemeName = 'dark-premium';
```

To bring back the original colours, write `'original'` there. Then build the site again:

```bash
npm run build
```

If `npm run dev` is running, stop it and start it again. Only the colours change, everything else stays the same. After that, make the link picture again too (see below), because it shows the top of the page.

All colours of the dark theme and the reasons for them are in `DARK_PREMIUM_THEME.md`. The original colours are in `ORIGINAL_COLOR_PALETTE.md`.

## Build and publish

```bash
npm run build
```

The finished website is now in the `dist` folder. You can open `dist/index.html` with a double click. To put it online, upload everything in that folder to any web host, for example GitHub Pages, Netlify, Vercel, Cloudflare Pages or your own hosting.

## Make the PDF and the link picture again

Do this after you change the plan, the top of the page or the theme. It needs Playwright, a tool that controls a browser. The PDF always has the original colours, because they are made for white paper.

```bash
npm install --no-save playwright && npx playwright install chromium
```

```bash
npm run build && npm run files
```

## Check the site

```bash
npm run check
```

```bash
npm run build && npm test
```

`npm run check` looks for mistakes in the code. `npm test` opens the finished site in a browser and uses it like a visitor. It needs Playwright too, and four to five minutes. It checks:

- 16 screen sizes, from a small phone to a very large screen, also a phone and a tablet on their side: no text is cut off, covered or too small, nothing is outside the screen, and every button is easy to tap
- that every example is seen together with its title and its words, from the first to the last moment, on phones, tablets, laptops and large screens
- that there is time to read every line, also in the parts that stay on the screen while the page moves
- that every part moves by itself, rests when it is off the screen, and stops when the visitor wants it to
- that the street in "How to join" waits for the visitor: one scroll brings one project, down and up again
- that the 24 tool logos fly to their places in one calm movement, however somebody scrolls
- very fast clicks, the menu, all links, the Back button and everything that opens
- that the page works without JavaScript and for people who want less motion
- weak colours, colours that are missing or in the wrong place, wrong headings, and words that must never be public

To run only one part of the check, add a word from its name:

```bash
npm test hero
```

## Where things are

| Folder or file | What it holds |
| --- | --- |
| `src/settings.ts` | Price, dates, contact details and links |
| `src/theme.config.ts` | Which theme is active |
| `src/data/program.ts` | Weeks, days, projects and new words |
| `src/data/tools.ts` | The names of the tools and their logos. What each tool does is in `src/components/sections/Tools.astro` |
| `src/data/contact.ts` | Turns your settings into the join button and its text |
| `src/pages/index.astro` | The page: the list of its parts, in order |
| `src/components/sections/` | One file for each part of the page |
| `src/components/tour/` | The four large examples at the top |
| `src/components/projects/` | The eight projects in action |
| `src/components/pictures/` | Smaller pictures: the houses in "How to join", a plant, and icons |
| `src/scripts/` | Everything that moves or opens. `site.ts` starts it all, and `film.ts` plays the examples |
| `src/themes/` | All colours: one file for each theme |
| `src/styles/` | Type and shared styles (`global.css`), the examples (`pictures.css`) and the page on paper (`print.css`) |
| `public/` | Fonts, tool logos, the crest, the PDF and the link picture |
| `scripts/` | Makes the PDF and the link picture, and puts the colours of the active theme into the page |
| `tests/` | The check that `npm test` runs |
| `DESIGN.md` | The design rules. Read this before you change how something looks or moves |
| `DARK_PREMIUM_THEME.md` | The dark theme: its colours, the reasons for them, and how to switch |
| `ORIGINAL_COLOR_PALETTE.md` | The original colours, and three ways to bring them back |
| `CLAUDE.md` | The working rules and the technical traps, for people and for AI assistants |

## Fonts and logos

- Poppins and Schibsted Grotesk are free fonts under the SIL Open Font License. The licences are in `public/fonts`.
- The tool logos belong to their owners. They show which tools the program uses. They do not mean that these companies are partners. The files come from the open collections SVG Logos (gilbarbara), Lobe Icons, Simple Icons and theSVG.
