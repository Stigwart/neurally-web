/**
 * Anonymous event counts in GoatCounter: no cookies, no personal data.
 * Best-effort. If the analytics script is blocked, nothing happens.
 *
 * Events appear in GoatCounter next to page views, named like
 * "book-call/services" (a click on the Calendly link from the Services page).
 */

declare global {
  interface Window {
    goatcounter?: { count?: (opts: { path: string; title: string; event: boolean }) => void };
  }
}

/** The page the event happened on: "home", "services", "insights/shadow-ai". */
export const pageName = () => location.pathname.replace(/^\/|\/$/g, "") || "home";

export const track = (path: string, title: string) => {
  try {
    window.goatcounter?.count?.({ path, title, event: true });
  } catch {
    /* analytics is best-effort */
  }
};

/** Count clicks on the booking link and on email links, by page. */
export const trackOutboundClicks = () => {
  document.addEventListener("click", (e) => {
    const link = (e.target as Element | null)?.closest?.("a[href]");
    if (!link) return;
    const href = link.getAttribute("href") ?? "";
    if (href.includes("calendly.com")) track(`book-call/${pageName()}`, "Clicked: book a discovery call");
    else if (href.startsWith("mailto:")) track(`email-click/${pageName()}`, "Clicked: email link");
  });
};
