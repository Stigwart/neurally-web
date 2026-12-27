# Employer logos

The scrolling gallery on the home and About pages shows the companies Stuart
has worked for. A company with a logo file here is shown as its logo. A
company without one has its name set in type.

## What is here

| Company                | File                         | Taken from                                              |
| ---------------------- | ---------------------------- | ------------------------------------------------------- |
| Compare the Market     | `compare-the-market.svg`     | comparethemarket.com, 27 December 2026                  |
| Fresha                 | `fresha.svg`                 | fresha.com, 27 December 2026                            |
| Not On The High Street | `not-on-the-high-street.svg` | notonthehighstreet.com, 27 December 2026                |
| Gumtree                | `gumtree.svg`                | gumtree.com, 27 December 2026. Recoloured cream to dark |
| Bloomberg              | `bloomberg.svg`              | Wikimedia Commons, `New Bloomberg Logo.svg`             |
| Accenture              | `accenture.svg`              | Wikimedia Commons, `Accenture.svg`                      |

Still set in type, because no file could be fetched: **ClearScore**
(`clearscore.svg`) and **HouseTrip** (`housetrip.svg`). Add a file with that
name and it replaces the text.

The logos are the companies' trade marks. They are shown only to say where
Stuart has worked, in one tone, and never to suggest a client relationship or
an endorsement. If a company asks for its logo to be removed, delete its file
and the name returns to type.

## Adding or replacing one

Add one file per company, named after its `slug` in `src/data/career.ts`. SVG
is best; PNG or WebP also work. Crop it tight to the logo and give it a
transparent background. The gallery draws every logo in grey on a light
section and flat white on a dark one, so colour does not matter.

The `logo` value next to each company in `src/data/career.ts` sets its
height: `"sm"` for a single line of lettering, `"md"` for a line with a mark
above it, `"lg"` for a stacked logo. Pick the one that makes the lettering
look the same size as its neighbours.
