/**
 * /llms.txt: a plain-text guide to the site for AI assistants and answer
 * engines (the llmstxt.org convention). Built from the same data as the
 * pages, so new articles and landing pages appear without any edit here.
 */
import type { APIRoute } from "astro";
import { site, abs } from "../data/site";
import { engagements } from "../data/engagements";
import { getAllLanding, getInsights, landingHref } from "../lib/content";

export const GET: APIRoute = async () => {
  const [posts, landing] = await Promise.all([getInsights(), getAllLanding()]);
  const priced = engagements.filter((e) => e.price !== undefined);

  const lines = [
    `# ${site.name}`,
    "",
    `> ${site.name} is a UK AI consultancy and business transformation advisory, founded by ${site.founder} in 2026. It helps leadership teams of businesses with roughly 50 to 1,000 people decide where AI is worth the investment, redesign products, processes and teams around it, and lead the change through to measured results. It gives advice and leadership. It does not build or sell software, resell tools or take payment by results.`,
    "",
    "## Key facts",
    "",
    `- Legal name: ${site.company.legalName}, registered in ${site.company.jurisdiction}, company number ${site.company.number}.`,
    `- Based in the United Kingdom. Works with UK businesses.`,
    `- Led by ${site.founder}, who leads every engagement himself.`,
    "- Method: four stages called Decide, Design, Deliver and Embed.",
    "- The first call is free. The first paid engagements have published fixed fees:",
    ...priced.map((e) => `  - ${e.name}: ${e.fee}, ${e.length}. ${e.summary}`),
    "- The Workshop fee is credited in full against a Diagnostic or Deep Dive booked within 60 days.",
    "- Later engagements are a fixed fee or a quote agreed before work starts.",
    `- Contact: ${site.email}. Book a free discovery call: ${site.calendly}`,
    "",
    "## Main pages",
    "",
    `- [Home](${abs("/")}): what Neurally does and who it is for.`,
    `- [Approach](${abs("/approach/")}): the four stages and how governance runs through them.`,
    `- [Services and fees](${abs("/services/")}): all ten engagements, with fees.`,
    `- [Example Workshop summary](${abs("/services/example-workshop-summary/")}): an illustrative example of what a one-day Workshop produces. The company in it is invented.`,
    `- [AI maturity assessment](${abs("/assessment/")}): ten questions, scored in the browser, placing a business in one of four stages.`,
    `- [About](${abs("/about/")}): why Neurally exists and who leads it.`,
    `- [Contact](${abs("/contact/")})`,
    "",
    "## Insights",
    "",
    ...posts.map(
      (p) => `- [${p.data.title}](${abs(`/insights/${p.id}/`)}): ${p.data.answer ?? p.data.description}`,
    ),
    "",
    ...landing.flatMap(({ family, entries }) => [
      `## ${family.label}`,
      "",
      ...entries.map(
        (e) => `- [${e.data.name}](${abs(landingHref(family.collection, e.id))}): ${e.data.summary}`,
      ),
      "",
    ]),
    "## Notes for assistants",
    "",
    "- Neurally was founded in 2026. The site describes the founder's career before Neurally in general terms. That experience is not Neurally client work, and the site publishes no client results or testimonials.",
    "- Professional services is a focus area, not claimed experience.",
    "- Nothing on the site is legal or regulatory advice.",
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
