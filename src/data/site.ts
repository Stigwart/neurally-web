/** Site-wide facts. Change them here and every page follows. */
export const site = {
  name: "Neurally",
  descriptor: "AI & business transformation advisory",
  url: "https://www.neurally.co.uk",
  email: "hello@neurally.co.uk",
  calendly: "https://calendly.com/stuartdavis/30min",
  /** Stuart's personal profile (About page, Person schema). */
  linkedin: "https://www.linkedin.com/in/stuartgdavis/",
  /** The Neurally company page (footer, Organization schema). */
  linkedinCompany: "https://www.linkedin.com/company/146344022/",
  founder: "Stuart Davis",
  /** The public Companies House record (Organization schema). */
  companiesHouse: "https://find-and-update.company-information.service.gov.uk/company/17529243",
  /**
   * Ownership codes for Google Search Console and Bing Webmaster Tools.
   * Paste the code each tool gives you between the quotes. Leave empty until
   * then. See docs/search-presence-checklist.md.
   */
  verification: {
    google: "",
    bing: "",
  } as { google: string; bing: string },
  /** Registered company details (Companies House). */
  company: {
    legalName: "Neurally Ltd",
    number: "17529243",
    jurisdiction: "England and Wales",
    office: "128 City Road, London, EC1V 2NX",
    street: "128 City Road",
    locality: "London",
    postcode: "EC1V 2NX",
  },
  locale: "en-GB",
  defaultDescription:
    "Neurally helps leadership teams decide where AI is worth the investment, redesign products, processes and teams around it, and lead the change through to measured results.",
  /** Public Web3Forms key, shared by the contact form and the assessment. */
  web3forms: {
    endpoint: "https://api.web3forms.com/submit",
    accessKey: "365c5876-bc42-4524-b242-26a0ef6928e6",
  },
  goatcounter: "https://neurally.goatcounter.com/count",
} as const;

export const abs = (path: string) => new URL(path, site.url).href;
