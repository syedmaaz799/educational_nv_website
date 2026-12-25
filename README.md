# NeuralVarsity: AI Agents & Automation

The website for the 4-week AI Agents & Automation program. It has two pages:

- `index.html`: the main page, with small exercises that visitors can try
- `plan.html`: the full 24-day plan, also available as a PDF

It is a frontend only. There is no server, no database, no tracking and no login. The exercises run in the visitor's browser and use prepared answers, so they cost nothing and never send what a visitor types.

## Fill in the missing details

Open **`src/settings.ts`**. It is the only file you need for this.

1. Replace `null` with your text in quotes. For example: `price: 'Rs. 15,000',`
2. Save the file and build the site again.

The first group (price, start date, class times, certificate, contact email) shows "To be announced" until you fill it in. When you add `enrolLink`, a "Join the program" button appears. If you only have an email address, a WhatsApp number or a phone number, the button opens that instead. The other details stay hidden until you fill them in.

When you know your web address, put it in `siteUrl`. Then a shared link shows a picture on WhatsApp and social media.

## Change the lessons, projects or tools

All of that text is in **`src/data/program.ts`**. The main page, the plan page and the PDF read from it. After a change, build the site and make the PDF again (see below).

## Run it on your computer

You need [Node.js](https://nodejs.org) 22.12 or newer.

```bash
npm install
```

```bash
npm run dev
```

Open the address it prints. The page updates while you edit.

## Build and publish

```bash
npm run build
```

The finished website is now in the `dist` folder. Upload everything in that folder to any web host, for example GitHub Pages, Netlify, Vercel, Cloudflare Pages or your own hosting. It works in any folder and on any address.

## Make the PDF and the link picture again

Do this only after you change the plan. It needs Playwright, a tool that controls a browser.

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

`npm run check` looks for mistakes in the code. `npm test` opens the finished site in a browser on phone and computer sizes, uses every exercise and reports problems. It needs Playwright too.

## Where things are

| Folder or file | What it holds |
| --- | --- |
| `src/settings.ts` | Price, dates, contact details and links |
| `src/data/program.ts` | Weeks, days, projects, tools and new words |
| `src/data/map.ts` | The shape of the NV map |
| `src/data/contact.ts` | Turns your contact details into links and a button |
| `src/components/` | One file for each part of the page |
| `src/scripts/` | What happens when a visitor uses an exercise |
| `src/styles/global.css` | Colours, type and shared styles |
| `public/` | Fonts, the crest, the PDF and the link picture |
| `DESIGN.md` | The design rules. Read this before you change how something looks |

## Fonts

Poppins, Besley and Atkinson Hyperlegible Next are free fonts under the SIL Open Font License. The licences are in `public/fonts`.
