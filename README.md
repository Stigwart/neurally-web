# Neurally website

The public site for [Neurally](https://www.neurally.co.uk), an AI and business
transformation advisory led by Stuart Davis.

It is a static site built with **Astro**, **TypeScript** (strict) and
**Tailwind CSS v4**, deployed to **Cloudflare Pages**. There is no server and no
database. Business documentation lives in Google Drive, not here (see
`CLAUDE.md`).

## Run it locally

You need Node 22.23.4 or newer (Node 22 LTS or 24 LTS).

```bash
npm install
```

```bash
npm run dev
```

That serves the site at `http://localhost:4321` with live reload.

To see exactly what Cloudflare will serve, including redirects and security
headers:

```bash
npm run build
```

```bash
npm run preview
```

`preview` runs `wrangler pages dev dist` on `http://localhost:8788`. It runs
locally and needs no Cloudflare account.

## Check your work

```bash
npm run verify
```

This runs, in order: `astro check` (types), ESLint, Prettier, the build, the
internal link check, HTML validation and the Playwright suite (smoke tests,
form tests against a mocked endpoint, axe accessibility checks). CI runs the
same steps on every pull request, plus Lighthouse (`npm run lhci`) with the
budgets in `lighthouserc.json`, and uploads the built `dist/` as an artefact.

The first time, install the test browser: `npx playwright install chromium`.

## Deploy

Cloudflare Pages builds and deploys automatically:

| Setting                | Value                 |
| ---------------------- | --------------------- |
| Framework preset       | Astro                 |
| Build command          | `npm run build`       |
| Build output directory | `dist`                |
| Production branch      | `main`                |
| Environment variable   | `NODE_VERSION` = `22` |

The Cloudflare Pages project is `neurally-web`, connected to this repository.
Every pull request gets its own preview URL (Cloudflare comments it on the PR).
Merging to `main` publishes to `www.neurally.co.uk`.

DNS is on Cloudflare (zone `neurally.co.uk`); GoDaddy is only the registrar.
Both `www` and the apex are proxied CNAMEs to `neurally-web.pages.dev` and are
custom domains on the Pages project. A zone Redirect Rule sends the apex to
`https://www.neurally.co.uk` with a 301 that keeps the path and query string,
and Always Use HTTPS is on. Email is Hostinger: the MX, SPF, DMARC and three
`_domainkey` CNAMEs are DNS only (grey cloud) and must stay that way.

`public/_redirects` holds the 301s from the old `.html` URLs. `public/_headers`
holds the security headers and cache rules. Both are plain text and are read by
Cloudflare Pages.

## Where things are

```
src/
  content/           Landing pages and articles (Markdown). Start here.
    industries/  teams/  use-cases/  insights/
  content.config.ts  The schema each Markdown file must satisfy
  data/              Facts used in more than one place
    engagements.ts     the engagement ladder and fees
    stages.ts          Decide, Design, Deliver, Embed
    career.ts          Stuart's timeline and career figures
    faqs.ts            FAQs for Home, Approach and Services
    assessment.ts      assessment questions and scoring
    site.ts            email, Calendly, Web3Forms key, analytics
  components/        Header, Footer, Ladder, StagePath, Faq, and so on
  layouts/           Base (every page), Landing, Hub
  pages/             One file per URL, plus RSS and OG image endpoints
  scripts/           Navigation and motion, the forms, the assessment
  styles/global.css  Design tokens and the few hand-written styles
public/              Files served as they are (_redirects, _headers, icons)
tests/               Playwright smoke and accessibility tests
docs/                Claims ledger, decision log, the rebuild brief
```

## Add a landing page (under ten minutes)

1. Copy the closest existing file in `src/content/industries/`, `teams/` or
   `use-cases/`. The file name becomes the URL:
   `src/content/industries/healthcare.md` is served at `/industries/healthcare/`.
2. Edit the front matter. Every field is checked when you build, and the error
   message names the field that is wrong. The ones that matter most:
   - `name`: short label for menus and breadcrumbs.
   - `headline` and `headlineSecond`: the two beats of the H1.
   - `seoTitle` (up to 62 characters) and `description` (110–165 characters).
   - `situation.quotes`: the reader's situation in their own words.
   - `decisions`, `risks`, `path`: the substance of the page.
   - `entry.engagement`: an id from `src/data/engagements.ts`. The fee and
     outputs are pulled in automatically, so they can't drift.
   - `faq`: three to six questions. They are also published as FAQ structured
     data.
   - `related`: two to four other pages, written `collection/file-name`.
3. Optionally write a few paragraphs of Markdown under the front matter.
4. Run `npm run dev` and open the page.
5. Add a row to `docs/claims-ledger.md` for each new fact, and add the URL to
   `tests/pages.ts` so the tests cover it.

The page appears in the navigation, the footer, its hub, the sitemap, and gets
its own Open Graph image. No code changes are needed.

Rules that still apply: no invented client results, testimonials or logos;
no figures from past roles (the optional `evidence` block describes the type
of work and names the employer); if the sector is a focus area and not a track record, say so
with `focusAreaNote`.

## Write and edit articles

Articles live in `src/content/insights/`, one file each. There are two ways
to work on them. Both end in the same place.

### In the editor (no code)

The site is set up for [Pages CMS](https://pagescms.org), a free editing
screen that saves straight to this repository. Nothing is installed on the
site and visitors never touch it.

**First time only**

1. Go to <https://app.pagescms.org> and choose **Sign in with GitHub**.
2. When asked, install the Pages CMS app on the `neurally-web` repository
   only.
3. Open `neurally-web` from the list. **Insights articles** is in the left
   menu.

**To write a new article**

1. At the top of the left menu is the branch name. Click it and create a new
   branch, for example `article-ai-policy`. This keeps your work off the live
   site until you are ready.
2. Open **Insights articles** and choose **Add an entry**.
3. Fill in the form. Each field says what it is for. The ones that matter
   most for search:
   - **Title**: phrase it the way someone would type it into Google.
   - **The short answer**: two or three sentences that answer the question
     on their own. Search engines and AI assistants quote this.
   - **Questions and answers**: the follow-up questions a reader would ask.
4. Leave **Draft** switched on until it is ready. Press **Save**.
5. To publish, switch **Draft** off and save. Then open the repository on
   GitHub, where a banner offers **Compare & pull request**. Open the pull
   request, wait for the green tick and the preview link, read the preview,
   and press **Merge**. The live site updates a minute or two later.

**To edit an existing article**, do the same on a new branch: open the
article, change it, set **Updated date** if the change is real, and save.

Saving on the `main` branch publishes immediately, with no preview and no
checks. Only do that with **Draft** switched on, or for a typo.

Writing guidance: start each section with the answer, use a question as the
heading where one fits, keep paragraphs short, and use a table when you are
comparing things. Don't include figures from past roles or anything that reads
as a client result (see `CLAUDE.md`).

### In a file

1. Create `src/content/insights/your-title.md`. The file name is the URL.
2. Front matter:

   ```yaml
   ---
   title: The question, as a reader would ask it
   seoTitle: Optional shorter title for search, 62 characters at most
   description: 110 to 165 characters for search results.
   standfirst: One or two sentences under the title.
   answer: The direct answer in two or three sentences, 80 to 420 characters.
   published: 2026-12-01
   tags: [Operating model]
   stage: design # optional: decide, design, deliver or embed
   related: [use-cases/ai-operating-model]
   faq:
     - q: A question a reader would ask?
       a: A short answer that makes sense on its own.
   draft: true
   ---
   ```

3. Write the article in Markdown. Use `##` for section headings.
4. Remove `draft: true` to publish. The article then appears on `/insights/`,
   on its topic pages, in `/rss.xml`, in `/llms.txt` and in the sitemap.
   Reading time is worked out from the length.
5. Add its address to `articlePages` in `tests/pages.ts` so the tests cover
   it.

Use `.mdx` instead of `.md` if you need a component inside an article.

If you add a field to the article schema in `src/content.config.ts`, add it
to `.pages.yml` too, or the editor won't show it.

## Search and AI assistants

- Every page has a title, description, canonical address and structured data
  (`src/lib/schema.ts`). Articles add `Article` and `FAQPage` data.
- `/llms.txt` is a plain-text guide to the site for AI assistants, built from
  the site's own data in `src/pages/llms.txt.ts`.
- The sitemap gives each article the date it last changed: `updated` if set,
  else `published`. Set `updated` when you revise an article.
- Topic pages (`/insights/tags/…`) are lists of links, so they are `noindex`
  and left out of the sitemap. Visitors can still use them.
- `public/robots.txt` allows all crawlers, including AI ones, by name.
- Ownership codes for Google Search Console and Bing go in
  `verification` in `src/data/site.ts`.
- GoatCounter counts enquiries as events: `book-call/<page>`,
  `email-click/<page>`, `contact-form-sent`, `assessment-complete/<result>`
  and `assessment-results-sent`.
- The steps that happen outside this repository (Search Console, Google
  Business Profile, directories) are in `docs/search-presence-checklist.md`.

## Employer logos

The scrolling row of past employers shows a logo where a file exists in
`src/assets/logos/` and the name in type where one does not. The README there
lists the files, where each came from and how to add one.

## Change the design tokens

All tokens are in the `@theme` block at the top of `src/styles/global.css`:
colours, fonts, the type scale, spacing, radii, easing and durations. Change a
value there and every utility that uses it follows (`text-headline`,
`bg-surface`, `duration-base`, and so on).

- **Stage colours** (`--color-decide`, `--color-design`, `--color-deliver`,
  `--color-embed`) are the only chroma on the site. Each stage always keeps its
  own colour.
- **Tones.** A section is dark by default. Add `tone="paper"` to a `Section`
  (or `data-tone="paper"` to any element) and the semantic colours inside it
  (`bg`, `fg`, `muted`, `line`) switch. The two sets are defined just under
  the `@theme` block.
- **Fonts** are self-hosted through Fontsource packages and imported at the top
  of the same file. To change a typeface, install its package, swap the import
  and update `--font-display`, `--font-sans` or `--font-mono`.

`DESIGN.md` describes the design system and the reasoning behind it.

## Integrations

| What                                         | Where it is configured                                 | Notes                                   |
| -------------------------------------------- | ------------------------------------------------------ | --------------------------------------- |
| Web3Forms (contact form, assessment results) | `src/data/site.ts`                                     | The access key is public by design      |
| GoatCounter analytics                        | `src/data/site.ts`, loaded in `src/layouts/Base.astro` | Cookie-free                             |
| Calendly                                     | `src/data/site.ts`                                     | External link only; nothing is embedded |

If you add a third party, add it to the Content Security Policy in
`public/_headers` and describe it on the privacy page.
