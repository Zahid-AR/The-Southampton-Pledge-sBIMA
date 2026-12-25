# The Southampton Pledge

A single-page, static GitHub Pages website for the Student BIMA pledge. Everything is self-contained: no API keys, build commands, database, external mapping service or JavaScript framework.

## Publish to GitHub Pages

1. Extract the ZIP. Open or create your GitHub repository.
2. Upload all the extracted files and the entire assets folder into the root of the repository (Add file → Upload files). Keep the folder structure intact. Commit the changes.
3. Go to Settings → Pages. Under Build and deployment select Deploy from a branch, choose your main branch and / (root), then Save.
4. GitHub will display the published URL after deployment. Open it and check the site on desktop and mobile.

To preview locally, open index.html in your web browser. No server is required.

## Update a signature

Open data.js. Each society has a unique ID and a record with these fields:

- signed: change from false to true only after confirming the pledge was signed.
- presidents.brother and presidents.sister: names, with explicit permission to publish.
- signedDate: date in YYYY-MM-DD format.
- signedLocation: location where the pledge was signed.

The map marker(s), BIMA emblem segment, green tick, totals, progress bar, signatory details and status filter all update automatically from these fields. Save and commit the edited file. The website does not collect or store signatures from visitors.

The 25 groups currently start as awaiting signature. Brighton & Sussex Medical School and Hull York Medical School each have two campus markers but one society record. Exeter's representation is based on prior academic-year evidence and should be reconfirmed. The roster is the working list from the society research, not a claim that every potential group in the UK has been found.

## Update the pledge

The text in the #pledge section of index.html is a draft based on the roundtable minutes and the shared-ownership concept. Replace it with the approved final text and remove the draft notice only after the wording has been agreed.

## Add or replace logos

17 society logos have been sourced from their publicly linked pages. The other eight display their initials. To replace a placeholder, place an approved image in assets/logos/ and set that society's logo property to its relative path (e.g. assets/logos/imperial.png). Logos are rendered around the emblem and in the directory. The existing source links and image source URLs are recorded in data.js. Public availability does not necessarily grant permission to republish logos; confirm permission for public deployment.

## Files

- index.html — the page and draft pledge
- style.css — responsive visual design
- app.js — interactive map, chart, filtering and accordions
- data.js — society names, sources and signature records
- map-data.js — simplified public-domain Natural Earth country boundaries
- assets/ — BIMA logo (official website), emblem viewport crop, and society artwork

The official BIMA artwork is from https://britishima.org/wp-content/uploads/2024/03/website-logo.svg. The regional map uses simplified Natural Earth data via https://github.com/datasets/geo-countries. Society logos remain the property of their respective organisations. Map pins are approximate representative campus locations, not signing venues.

Do not publish personal emails or phone numbers. Obtain consent to publish names, dates and signing locations.
