# NeuralVarsity: AI Agents & Automation

The website for the 4-week AI Agents & Automation program.

| Page | What it is for |
| --- | --- |
| Home (`index.html`) | What the program is, who it is for, what students build, how it works and how to join |
| Projects (`projects.html`) | The 8 projects, each with an example of the result |
| Syllabus (`syllabus.html`) | All 24 learning days, week by week. The same plan is also a PDF |
| Wrong address (`404.html`) | Helps visitors who follow an old or wrong link |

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

## Fill in the missing details

Open **`src/settings.ts`**. It is the only file you need for this.

1. Replace `null` with your text in quotes. For example: `price: 'Rs. 15,000',`
2. Save the file and build the site again.

What happens then:

- **`joinLink`** puts a "Join the program" button in the "How to join" part. Without it, visitors can only download the plan. If you have no form yet, fill in `whatsapp`, `contactEmail` or `phone`, and the button opens that instead.
- **`startDate`**, **`classTimes`** and **`price`** appear in the table "The program at a glance". The sentence "We are still setting the start date, the class times and the price" becomes shorter by itself and disappears when nothing is missing.
- All other details stay hidden until you fill them in. Some of them also add a question to "Questions before you join".
- **`siteUrl`** is your web address. With it, a shared link shows a picture on WhatsApp and social media.

## Change the lessons or projects

All of that text is in **`src/data/program.ts`**. The pages and the PDF read from it. After a change, build the site and make the PDF again (see below).

## Build and publish

```bash
npm run build
```

The finished website is now in the `dist` folder. You can open `dist/index.html` with a double click. To put it online, upload everything in that folder to any web host, for example GitHub Pages, Netlify, Vercel, Cloudflare Pages or your own hosting.

## Make the PDF and the link picture again

Do this after you change the plan or the top of the home page. It needs Playwright, a tool that controls a browser.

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

`npm run check` looks for mistakes in the code. `npm test` opens the finished site in a browser at 11 screen sizes, uses the menu, the links and everything that opens, and looks for text that is cut off, weak colours, broken links and words that must never be public. It needs Playwright too.

## Where things are

| Folder or file | What it holds |
| --- | --- |
| `src/settings.ts` | Price, dates, contact details and links |
| `src/data/program.ts` | Weeks, days, projects and new words |
| `src/data/tools.ts` | The names of the tools and their logos |
| `src/data/contact.ts` | Turns your settings into the join button and its text |
| `src/pages/` | One file for each page |
| `src/components/home/` | One file for each part of the home page |
| `src/components/pictures/` | The example pictures: chat assistant, automation, website and so on |
| `src/scripts/` | Opening and closing, smooth scrolling, and the steps in the pictures |
| `src/styles/` | Colours, type and shared styles (`global.css`) and the picture system (`pictures.css`) |
| `public/` | Fonts, tool logos, the crest, the PDF and the link picture |
| `DESIGN.md` | The design rules. Read this before you change how something looks |

## Fonts and logos

- Poppins and Schibsted Grotesk are free fonts under the SIL Open Font License. The licences are in `public/fonts`.
- The tool logos belong to their owners. They show which tools the program uses. They do not mean that these companies are partners. The files come from the open collections SVG Logos (gilbarbara), Lobe Icons, Simple Icons and theSVG.
