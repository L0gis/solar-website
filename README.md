# Halo Renewables website

A proposed new site for [Halo Renewables](https://halo-renewables.co.uk/), Sigenergy and AIKO installers based in Yaxley, Peterborough.

It's a single long interactive homepage built from plain HTML, CSS and JavaScript, with no build step and no dependencies.

## Run it locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## What's on the page

| Section | What it does |
| --- | --- |
| Hero | Animated halo ring (the logo mark) with drifting light particles and pointer parallax |
| 24 hours in a Halo home | Interactive day simulation: drag the clock or press play, switch between summer and winter, and watch energy flow between panels, SigenStor, home, EV and grid |
| The system | Cards for AIKO ABC panels, SigenStor, Sigen Battery 10.0 modules, Gateway, Sigen AC/DC chargers and the mySigen app |
| Why AIKO | Before/after slider comparing a conventional panel face with an all-back-contact one |
| Battery stacker | Add or remove Sigen Battery 10.0 modules (9.04 kWh total, 8.76 kWh usable each, per Sigenergy’s datasheet) and see the capacity in everyday terms |
| Platinum Packages | Up to 15 years' warranty messaging |
| Process | Four steps, with a progress line drawn on scroll |
| Reviews | Two scrolling rows of testimonials and a link to Trustpilot |
| About / coverage | Family-run story, values and a map of the area covered |
| Quote | Three-step enquiry form (see below) |

## Before launch

- **Quote form isn't connected.** `js/main.js` has a `TODO` where the submission should go (email, CRM or form service). For now it validates the form and shows a notice saying nothing was sent.
- **Remove `noindex`.** Take out the `robots` meta tag in `index.html` and the `X-Robots-Tag` header in `netlify.toml`.
- **Check the domain.** `canonical`, Open Graph tags, the JSON-LD, `robots.txt`, `sitemap.xml` and `llms.txt` all assume the site goes live at `https://halo-renewables.co.uk/`. Update them if not.
- **Business details on MCS differ from the website.** The site uses the details from Halo's current website (8 Ravenscourt, Harrier Way, Yaxley PE7 3AT; 01733 898330; hello@halorenewables.co.uk). The MCS directory entry (NAP-63928) lists 8 + 9 Ravens Court, PE7 3WL, 01733 301247 and a Gmail address. Halo can update MCS through NAPIT so the two match, and should keep Google Business Profile and Trustpilot consistent too.
- **Add map coordinates** to the JSON-LD once Halo confirms them. Opening hours (Mon–Fri 9am–4pm) are in.
- **Register the site** with Google Search Console and Bing Webmaster Tools, and submit `sitemap.xml`.
- **Keep `llms.txt` and the JSON-LD in step** with the page when products, specs or contact details change.
- **Check the content with Halo.** Look at accreditations, warranty wording, phone numbers, areas covered and product specs. Several of these came from the current site, which isn't always consistent.
- **The day simulation is illustrative.** It isn't an MCS performance or savings estimate and says so on the page. Payback figures belong in quotations.
- **Reviews** are written into `index.html` (so crawlers can read them), quoted word for word from the testimonials Halo already publish. Only add reviews Halo has published or has permission to use. Don't add star ratings to the structured data from these self-published reviews.
- **Privacy and cookie policy** links currently point at the existing site.

## Files

```
index.html          page markup
css/styles.css      all styles
js/main.js          interactions and the energy simulation
assets/img/         logo, ring mark, team photo and accreditation badges (from Halo's current site)
assets/fonts/       Outfit and Inter (SIL Open Font License)
netlify.toml        hosting config for Netlify
robots.txt          crawler rules (search engines and AI crawlers allowed)
sitemap.xml         sitemap for search engines
llms.txt            plain-text summary of Halo for AI tools
```
