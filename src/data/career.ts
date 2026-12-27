/**
 * Stuart's career history. Everything here predates Neurally.
 *
 * Stuart's rule (December 2026): no specific figures from past roles appear
 * on the site. Describe the type of work in general terms only.
 */
export const timeline = [
  {
    years: "2025–Sept 2026",
    employer: "Compare the Market",
    role: "Head of Product (Data, AI, Apps & Ops)",
    body: "Wrote the consumer AI and app strategy, won board backing and then delivered it: the company's first consumer AI assistant and the first ChatGPT app for insurance, built within FCA and Consumer Duty rules. Built the Product AI and Product Operations functions and redesigned how the product organisation works around AI.",
  },
  {
    years: "2023–2025",
    employer: "Fresha",
    role: "Head of Product (Banking & Payments)",
    body: "Led payments, banking, insights and payroll at a global platform serving businesses and their customers, heading teams across London, Warsaw and Kosovo with profit-and-loss accountability. Launched a machine-learning and AI subscription data product, which taught him to judge AI by the revenue it earns or the cost it removes, not by the demo.",
  },
  {
    years: "2021–2023",
    employer: "ClearScore",
    role: "Product leadership",
    body: "Led growth and the core app experience for a consumer credit marketplace, including an Open Banking product. New data only creates value when the product and the team change with it.",
  },
  {
    years: "2019–2021",
    employer: "Not On The High Street",
    role: "Product leadership",
    body: "Set the strategy to move a curated gifting marketplace towards inspiration-led commerce, and made the teams faster at delivering it. Changing what a business offers means changing how it is organised too.",
  },
  {
    years: "2015–2019",
    employer: "Gumtree (eBay)",
    role: "Product leadership",
    body: "Led product teams and launched a Jobs vertical that became a major line of the UK business. An early lesson in redesigning how teams work as well as what they build.",
  },
  {
    years: "2013–2014",
    employer: "HouseTrip",
    role: "Product manager, search",
    body: "Search at a European holiday-rental marketplace: matching people to the right option at scale, which is now one of the places AI earns its keep.",
  },
  {
    years: "2010–2013",
    employer: "Bloomberg",
    role: "Product manager",
    body: "Built for professional users who won't tolerate inaccuracy. It still shapes how he thinks about trust in AI products.",
  },
  {
    years: "2006–2009",
    employer: "Accenture",
    role: "Senior consultant",
    body: "He saw how big-firm consulting works from the inside, including where value gets lost between the people who sell the work and the people who deliver it.",
  },
  {
    years: "1999–2003",
    employer: "University of Bath",
    role: "M.Eng (Hons) Innovation and Engineering Design",
    body: "",
  },
];

/**
 * Past employers, for the scrolling gallery. To show a real logo, add a file
 * named after the slug to src/assets/logos/ (see the README there). Until a
 * file exists the name is set in type.
 *
 * `logo` sets the height the logo is drawn at, so that the lettering in each
 * one looks a similar size: "sm" for a single line of type, "md" for a line
 * with a mark above it, "lg" for a stacked logo.
 */
export const employers = [
  { slug: "compare-the-market", name: "Compare the Market", logo: "lg" },
  { slug: "fresha", name: "Fresha", logo: "sm" },
  { slug: "clearscore", name: "ClearScore", logo: "sm" },
  { slug: "not-on-the-high-street", name: "Not On The High Street", logo: "lg" },
  { slug: "gumtree", name: "Gumtree", logo: "sm" },
  { slug: "housetrip", name: "HouseTrip", logo: "sm" },
  { slug: "bloomberg", name: "Bloomberg", logo: "sm" },
  { slug: "accenture", name: "Accenture", logo: "md" },
] as const;

/** The kinds of work Stuart led in those roles, in general terms. */
export const experience = [
  {
    title: "AI strategy, from board approval to launch",
    body: "Wrote the consumer AI strategy for a regulated comparison business, won board backing and led the launch of its first consumer AI assistant, within FCA and Consumer Duty rules.",
  },
  {
    title: "Redesigning how teams work around AI",
    body: "Built product AI and product operations functions, and changed how a product organisation plans, decides and delivers.",
  },
  {
    title: "New revenue lines and data products",
    body: "Led payments, banking and payroll products with profit-and-loss accountability, including a machine-learning data product sold by subscription.",
  },
  {
    title: "Marketplace growth and new verticals",
    body: "Led product teams at consumer marketplaces through growth, a new jobs vertical and an Open Banking product.",
  },
];

/**
 * Previous results, shown on Home and About.
 *
 * - `body` is a summary in our words, so it never appears in quotation marks.
 * - `draftQuote` is placeholder wording written for Stuart, not something the
 *   person said. It shows on preview builds, labelled as a draft, and never on
 *   the live site.
 * - `quote` is for the person's exact words, once they have agreed to be named.
 *   Fill it in and delete `draftQuote`: the quote then replaces the summary.
 */
export interface PreviousResult {
  title: string;
  body: string;
  person?: string;
  draftQuote?: string;
  quote?: string;
}

export const previousResults: PreviousResult[] = [
  {
    title: "A product operating system for a major UK comparison site",
    body: "Stuart built the product operating system: one place for roadmaps, commitments, dependencies and resourcing across the product organisation.",
  },
  {
    title: "More from one day than from other training",
    body: "Saj had been to training workshops with other companies, and said she got more from a day with Stuart than from any of them.",
    person: "Saj",
    draftQuote:
      "I've been to training workshops with other companies, and I got more from one day with Stuart than from any of them.",
  },
  {
    title: "Work at the level of a top engineer",
    body: "Ryan, who works in technology, said that what they built with Stuart was at the same level as a top engineer's work.",
    person: "Ryan",
    draftQuote: "What we built with Stuart was at the same level as a top engineer's work.",
  },
];
