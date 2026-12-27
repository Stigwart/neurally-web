# Search presence checklist

The site is built to be found. These are the steps that happen outside the
repository. They are in order of value. Each takes minutes, and most are
free.

Searching "neurally" in the UK does not currently return this site, and
Google sends it almost no visitors. Steps 1 to 4 are what change that.

## 1. Google Search Console (15 minutes, free)

This tells Google the site exists and shows you which searches find it.

1. Go to <https://search.google.com/search-console> and sign in with the
   Google account you use for Neurally.
2. Choose **Add property**, then **Domain**, and enter `neurally.co.uk`.
3. Google shows a line of text (a TXT record). Add it to the domain's DNS
   settings in Cloudflare: **DNS**, **Records**, **Add record**, type **TXT**,
   name `@`, and paste the text as the content. Back in Search Console, press
   **Verify**.
   - If you would rather not touch DNS, choose **URL prefix** instead, enter
     `https://www.neurally.co.uk`, pick the **HTML tag** method, copy the code
     inside `content="…"` and paste it into `verification.google` in
     `src/data/site.ts`.
4. Open **Sitemaps**, enter `sitemap-index.xml` and press **Submit**.
5. Open **URL inspection**, paste the home page address and press **Request
   indexing**. Do the same for `/services/` and two or three articles.

Check back weekly. **Performance** shows the searches, **Pages** shows what
is indexed.

## 2. Bing Webmaster Tools (5 minutes, free)

Bing's index is used by ChatGPT search and Copilot, so this matters for AI
answers as well as for Bing.

1. Go to <https://www.bing.com/webmasters> and sign in.
2. Choose **Import from Google Search Console**. It copies the site and the
   sitemap across.

## 3. Google Business Profile (20 minutes, free)

The search "ai consultant uk" shows a map of businesses above the ordinary
results. A profile is how you appear there, and it helps the name "Neurally"
resolve to you.

1. Go to <https://business.google.com> and choose **Add your business**.
2. Name: `Neurally`. Category: **Business management consultant**. Add
   **Management consultant** as a second category if offered.
3. Choose **I deliver goods and services to my customers** and set the
   service area to the United Kingdom. This hides the street address, which
   is right for a registered office you don't work from.
4. Add the website, `hello@neurally.co.uk`, a short description using the
   words "AI consultancy", and the three fixed-fee services with their
   prices.
5. Google verifies by video, phone or post. Follow whichever it offers.

Keep the name, address and website exactly the same everywhere you list the
business. Consistency is what the search engines check.

## 4. LinkedIn (10 minutes, free)

1. On the Neurally company page, check the website link, the tagline and
   the **About** text use "AI consultancy" and "UK".
2. On your own profile, set the current role to Founder at Neurally, linked
   to the company page, with the website in **Contact info**.
3. When an article is published, post it from your own profile with two or
   three sentences of your own. Links from real posts are how new pages get
   found.

## 5. Directories (an hour, mostly free)

Directory pages rank on the first page for "ai consultant uk". A listing
puts you on a page that already ranks, and gives the site a link.

- **Clutch** (<https://clutch.co>): free basic profile. It carries more
  weight once there are client reviews, so create it now and return to it.
- **Consultancy.uk** (<https://www.consultancy.uk>): the UK consulting
  directory. Firm profiles are arranged with their team, and there may be a
  fee. Ask before committing.
- **Companies House** is already correct and the site links to it.
- **Crunchbase** (<https://www.crunchbase.com>): free company profile.

Only list where the profile can be complete and accurate. A dozen thin
listings help less than three good ones.

## 6. Links from people who know the work (ongoing)

The site has almost no links from other sites, and links are still the
strongest signal. The honest ways to earn them:

- Ask former colleagues and partners who mention you online to link to the
  site.
- Offer one of the articles as a guest piece, or as a source, to a trade
  publication in financial services, insurance or SaaS.
- Speak at an event or on a podcast, and ask for a link in the write-up.

Don't buy links or use link exchanges. They carry real risk and little value.

## 7. Read the numbers (5 minutes a week)

- **GoatCounter** (<https://neurally.goatcounter.com>): visits by page, and
  the enquiry events. `book-call/<page>` is a click on the booking link,
  `email-click/<page>` a click on an email link, `contact-form-sent` and
  `assessment-results-sent` are forms. The page in the name tells you which
  pages produce enquiries.
- **Search Console**: which searches show the site, and at what position.
  When an article sits at positions 8 to 20 for a search, improving that
  article is the cheapest win available.

## 8. Keep publishing

Nine articles is a start. One good article a month, each answering a
question a buyer types, does more than a burst and a long silence. The
README explains how to add one without code.

## What the site already does

Titles and descriptions on every page, a sitemap, structured data for the
company, the founder, the services with prices, articles and FAQs, a feed at
`/rss.xml`, a guide for AI assistants at `/llms.txt`, and a robots file that
admits AI crawlers by name.
