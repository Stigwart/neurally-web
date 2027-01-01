/** Every route the site serves, used by the smoke and accessibility tests. */
export const corePages = [
  "/",
  "/approach/",
  "/services/",
  "/services/example-workshop-summary/",
  "/about/",
  "/contact/",
  "/assessment/",
  "/privacy/",
  "/insights/",
];

export const landingPages = [
  "/industries/",
  "/industries/financial-services-insurance/",
  "/industries/marketplaces-ecommerce/",
  "/industries/b2b-saas/",
  "/industries/professional-services/",
  "/teams/",
  "/teams/product-technology-leaders/",
  "/teams/operations-customer-service/",
  "/teams/ceos-founders-boards/",
  "/use-cases/",
  "/use-cases/ai-strategy-for-boards/",
  "/use-cases/ai-transformation-rescue/",
  "/use-cases/ai-operating-model/",
  "/use-cases/ai-governance/",
];

/** Add a line here when an article is published, so the tests cover it. */
export const articlePages = [
  "/insights/ai-in-2026-and-2027/",
  "/insights/how-much-does-an-ai-consultant-cost/",
  "/insights/what-does-an-ai-consultant-do/",
  "/insights/how-to-choose-an-ai-consultancy/",
  "/insights/four-stages-of-ai-maturity/",
  "/insights/how-to-build-an-ai-business-case/",
  "/insights/shadow-ai/",
  "/insights/why-ai-pilots-dont-pay-back/",
  "/insights/what-stays-with-people/",
  "/insights/ai-governance-under-consumer-duty/",
];

export const allPages = [...corePages, ...landingPages, ...articlePages];

export const redirects: [string, string][] = [
  ["/approach.html", "/approach/"],
  ["/services.html", "/services/"],
  ["/about.html", "/about/"],
  ["/contact.html", "/contact/"],
  ["/assessment.html", "/assessment/"],
  ["/privacy.html", "/privacy/"],
  ["/sitemap.xml", "/sitemap-index.xml"],
];
