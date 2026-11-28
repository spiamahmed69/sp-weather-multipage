# SP Weather — Multi-page Static SEO Version

Site 04 of 12 in the SP Siam Ahmed rebuild list. A NEW static site — do NOT
edit the existing React app or its live Vercel site (sp-weather-seven.vercel.app);
that site was used only as a design reference (structure/UI-UX only, no text
or images copied).

## What it is
Pure static HTML + one shared CSS file (`assets/css/style.css`) + one vanilla
JS file (`assets/js/weather.js`). No framework, no single-page app. Every page
reads fully without JavaScript (explain, lists, guides); JS only fetches live
weather, search/filter, dark mode, °C/°F toggle and the mobile menu.

Planned live base URL: https://sp-weather-bd.netlify.app/
(Not deployed yet — parent handles Netlify + GitHub upload. No Google Search
Console verification tag was added — the user supplies the code later.)

## Pages (94)
| Group | Pages |
|---|---|
| Main | `/`, `/today/`, `/hourly/`, `/forecast-7-day/`, `/forecast-16-day/` |
| Districts | `/districts/` index + 8 division pages (`/divisions/<division>/`) + **64 district pages** (`/districts/<district>/`) |
| News (explainers) | `/news/` + 6 articles: kalboishakhi, flood-preparedness, heatwave, cold-wave, cyclone-preparedness, monsoon-rain |
| Info | `/warnings/`, `/map/`, `/about/`, `/settings/`, `/contact/`, `/faq/`, `/developer/`, `/privacy/`, `/terms/` |

Every public page has: unique `<title>`, meta description, keywords
(including "SP Weather", "SP Siam Ahmed project", "sp siam ahmed", "md siam",
"md siam project", "nlith agency"), canonical to sp-weather-bd.netlify.app,
Open Graph, JSON-LD (WebPage + Organization/Person), and the footer
"Project by Nlith Agency" (https://nlith-agency.netlify.app/) +
"Developer: SP Siam Ahmed, CEO Nlith Agency". No link anywhere to
sp-siam-ahmed.netlify.app (per user instruction — separate standalone sites).

`sitemap.xml` lists all 94 public pages; `robots.txt` at root.

## Live weather — how it works
`assets/js/weather.js` fetches the Open-Meteo API in the visitor's browser
(`https://api.open-meteo.com/v1/forecast`, free, no key) for the district's
lat/lon (stored in each page's `data-lat`/`data-lon`, accurate to ~0.5°):
current temperature, feels-like, humidity, wind, rain chance, cloud cover,
pressure, sunrise/sunset, next 24 hourly values, and daily max/min for
7 days (home/today/hourly/7-day/district pages) or 16 days (16-day pages).

## Honest limits
- **No fake temperatures:** if the Open-Meteo fetch fails, the page shows a
  clear error ("লাইভ আবহাওয়ার তথ্য এখন লোড করা যায়নি") with a link to BMD —
  never a made-up temperature. The old live site's stale cached forecast
  (22 Nov labelled as today on 28 Nov) was NOT copied.
- **Open-Meteo is sometimes slow/overloaded:** on 2026-11-28 the API returned
  503 "service is overloaded" and 25s+ timeouts from this VM, then worked in
  under 1s minutes later (Dhaka 23.9°C verified directly). The page therefore
  retries the fetch automatically up to 3 times (2.5s apart) before showing
  the error, and the error has a retry button. A failed load means the API
  did not answer in time — not a bug in the page's request (the same request
  returns 200 with full data when the API is healthy).
- **Daily request limit is per IP:** at 18:49 on 2026-11-28 the cloud
  browser's shared IP got `{"reason":"Daily API request limit exceeded.
  Please try again tomorrow.","error":true}` from Open-Meteo, while the same
  request from this VM returned 200 with Dhaka 23.9°C. So a visitor's own
  phone/network normally sees live data; a shared IP that many people use
  can hit the limit and then sees the honest error until the limit resets
  (next day). To reduce calls, each district's data is cached in the
  visitor's browser for 30 minutes, and if the live fetch fails but an older
  saved copy exists, that copy is shown clearly labelled with its time —
  never presented as live.
- **No official warnings issued here:** `/warnings/` explains warning types
  and links to BMD (bmd.gov.bd) and FFWC (ffwc.gov.bd); it does not claim any
  current warning exists.
- **News are explainers, not real events:** the 6 news articles are guides
  (kalboishakhi, flood/heatwave/cold-wave/cyclone/monsoon preparedness),
  labelled as such, dated only as publication dates (28 Nov 2026).
- **Map is a district list, not live radar:** `/map/` links every district;
  no broken Leaflet/OpenStreetMap embed.
- Forecast reliability is stated on the pages: first 3 days most reliable,
  uncertainty grows with distance; 16-day is a general outlook only.
- Settings (my district, °C/°F, dark mode) are stored only in the visitor's
  browser (localStorage). No notifications are sent — the setting is
  preference-only. Contact form is a demo (nothing is submitted).

## Rebuild
`python3 build.py` — regenerates all 94 `index.html` files, `sitemap.xml`
and `robots.txt` from the shared template + district data in `build.py`.
