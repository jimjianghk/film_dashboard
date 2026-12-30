# Jim's Cinema Log

A single-page dashboard that visualizes a year of filmgoing in New York City. Built with vanilla HTML, CSS, and JavaScript, with no frameworks or charting libraries.

Data is sourced from a personal spreadsheet on Dropbox and synced by a manually dispatchable GitHub Actions workflow, with cron-job.org triggering the regular runs.

## Dashboard

The dashboard is driven by the film log exported from the source spreadsheet. A generated manifest lists each year's data file; archive views load archived data for past years in the dashboard design.

### Archive views

A year menu in the top-right corner links between every year listed in the data manifest. In archive views, stats are capped at December 31 of the year. The log begins on August 2, 2016, so the 2016 data is only for a partial year.

### Masthead

Red *The Economist*-style masthead above a title ("{year} in cinema") and a subtitle indicating the date range. Current year's end date uses the "end data day rule": today in New York if a film is logged today, otherwise yesterday. Archive end dates use the last screening date in the archive.

In the first half of January the current year's title opens on the previous year, then flips to the current one.

During June (in the browser's real current month in New York time), a slim five-stripe pride accent extends from the right edge of the masthead.

The masthead links back to the home page, i.e. the current-year dashboard at the top of the page.

### Stats row

Six summary cards cover total screenings, days at the cinema, average rating, total runtime, total spending, and unique NYC venues visited. Days at the cinema counts distinct screening dates against elapsed days using the same end data day rule. Average rating excludes unrated films and collapses rewatches to unique titles before averaging. Total spending combines per-screening prices (foreign tickets at their USD-converted value) with membership fees; unique venues exclude the `OTHER` catch-all. When data exists for the whole previous year, an off-by-default toggle reveals same-date comparisons, year on year.

### Chart navigation

A floating navigation bar holds one short tab per chart section, and lights the tab(s) for the chart(s) currently in view. Clicking a tab scrolls to its chart and records the section in the URL fragment.

### Cumulative screenings

Line chart tracking the running total of screenings over the year. The x-axis starts at January 1 (or August 2 in 2016), and ends on the end data day (or December 31 if the year has ended). A cursor trace reveals the cumulative count for any date.

On the current year's dashboard, an off-by-default "Show forecast" switch extends the chart through December 31 and sketches how the year is forecast to play out. The forecast is based on data reaching back to 2017, excluding 2020 and 2021 for covid-related distortions. The switch stays hidden until the end data day reaches March 1.

### Screening format chart

Treemap with one group per base projection format (DCP / 35mm / 70mm / 16mm). Within each group, Standard forms the outline and premium formats sit together in a corner block. 3D screenings are striped areas inside their formats' tiles, and hovering or tapping one shows the format's full name and 3D count. A key in the chart header gives the total number of 3D screenings.

### Rating chart

Horizontal bar chart with numeric 1-to-10 labels. Bars are color-coded across a 10-step palette running from deep red (1) to deep navy (10). An additional grey "Unrated" bar appears when applicable. Hovering or tapping a bar shows its exact count. Three text toggles (All / New releases / Repertory) subset by production year, with films from the current or previous year counted as new releases; a dedup switch collapses rewatches to unique titles. A shorts program counts as a new release only when every production year it lists is the current or previous year. The axis is set by the longest bar across all films at the current dedup state, so switching between All / New / Rep doesn't rescale; only toggling dedup does.

### Production decade chart

Horizontal bar chart grouping films by the decade they were produced. Exact counts work as in the rating chart (see above). Has its own dedup toggle; the axis rescales to the largest decade in the current view.

A shorts program whose production years all fall in one decade counts toward that decade. When its years span multiple decades it lands in a "Various" bar that sits below the decade bars.

### Runtime distribution

Vertical histogram with 5-minute bins. Has its own dedup toggle; bin structure stays fixed across views while the axis rescales to the tallest bin in the current view. Exact counts work as in the rating chart. The chart fills the available viewport width until the bars need more room, then becomes horizontally scrollable. When an outlier bin sits well apart from the main mass, the empty bins between them collapse into an elided gap: three dots sit inline with the x-axis labels and the axis line breaks into separate mass and outlier segments.

### Screening venue chart

Two text modes, with the map shown by default; each venue's circle and bar turn into each other when toggled:

- **Map**: a circle on each venue over a static map of New York City, with circle area proportional to the venue's screenings. The busiest venue is outlined and labeled with its full name and screening count; hovering another circle moves the outline and label to it. `OTHER` screenings, denoting "Non-NYC or non-standard venues", appear as a grey circle in a box in the map's corner.
- **Bar chart**: two-column horizontal bar chart sorted by count. Exact counts work as in the rating chart. Hovering a venue code reveals the full cinema name via tooltip. The `OTHER` catch-all sorts last when present, and uses a grey bar.

### Screening calendar

Monthly heatmap grid covering the whole dashboard year, January through December, with days after today in New York, and those before the log began, shown as faded outlines; phones leave out fully faded months. Hovering a tile with screenings shows a tooltip with film titles and color-coded rating badges (see the log table section below). Hovering an empty tile that isn't faded shows "No screenings"; today's tile (when no film is logged yet) shows "Awaiting data" instead. On the 2020 and 2021 views, days of the covid cinema closure are faintly hatched and show "Cinemas closed". Three text modes, each with its own legend:

- **Number of screenings**: tile color darkens with count across four steps, the last for 4 or more films.
- **Total runtime**: tile color follows the day's combined runtime on a fixed scale, so the color-to-runtime mapping stays consistent across years. The legend shows a continuous color spectrum, labeled from "1.5h or shorter" to "6h or longer".
- **Average rating**: tile color interpolates across the same rating palette as the bar chart, with a softened 5-to-6 bridge to keep midrange averages legible. Days with only unrated screenings are grey. The legend shows a matching continuous spectrum, labeled from "Rated 1" to "Rated 10", plus a detached grey key when unrated days are present.

### Festivals and series table

Every named festival or series in a sortable table with five columns: series name, venue (each venue the series played at, most frequent first), month (the months it screened in), number of screenings, and average rating. The average appears in the same rectangular badge as the log, with the badge color following the same continuous rating scale as the calendar's average-rating view. A series with no rated screening shows the grey unrated badge instead. Sorting by venue splits a series that played more than one venue into a row per venue, each showing that venue's own months, its screenings as a share of the series total ("23 (out of 24)"), and the average of its own screenings. The table scrolls within a viewport, and has the same horizontal overflow behavior as the log table (see below).

### Complete log table

Sortable, filterable table of every screening. Nine columns: date, title, year, runtime, rating, format, price, venue, and series. Features:

- Click any header to sort (ascending/descending). Null ratings always sort to the bottom. Shorts programs sort by their oldest listed year when sorting oldest-first and by their newest when sorting newest-first. Sorting by title or series ignores a leading English, French, Italian, or Spanish article (the, a, an, le, la, les, l', un, il, el, los).
- A shorts program's Year cell lists each production year on its own line.
- A "Rewatches only" switch in the Title header filters the table to rewatches.
- Chinese-language films are logged bilingually, with an English title in gray after the original title in Chinese; sorting by title places these rows by their English titles.
- Dropdown filters on date (by month), year (by decade), rating, format, venue, and series. A shorts program appears under every decade at least one of its production years belongs to.
- Free-text search on title that works with CJK input methods and finds a bilingually logged film by either title.
- When the table overflows horizontally, a `>>>` cue marks more columns; clicking it scrolls right.
- Rating badges are color-coded rectangles matching the bar chart palette. Unrated films show a grey badge.
- A screening paid in a foreign currency shows its original local price in the Price cell (e.g. CN¥50 or €14.50), while sorting on the column uses the USD-converted value so every row orders on one scale.

### Page footnotes

A row of small notes between the log table and the footer carries the symbol callouts referenced from the 2016 view's subtitle and days-at-the-cinema stat, the hero "Total spending" stat, the forecast switch on the cumulative chart, the format chart's 3D key and DCP label (and the Format column), the rating chart's Repertory toggle, the decade chart's Various bar, and the Price column header. Symbols run in a fixed sequence (asterisk, dagger, double dagger, chapter sign, then those same four doubled) assigned in page order to whichever notes are present.

### Screening definition page

The `/definition` page explains the counting rules behind the screening totals. It is reached from a "What's a screening?" link that sits beside the year-on-year comparison toggle below the stats row. The page switches to a white, article style.

### Sparse mode

When the year has fewer than 5 logged films, the masthead and stats row render as usual but the charts grid, every chart and table section, and the Format and Price column footnotes are hidden. In their place, a short note says the charts will appear once more films are logged, so the page stays presentable early in the year.

## Design

- Cream paper background styled after *The Economist*
- Sans font throughout (with Headline for the page title and hero stat values), signature red masthead, black section rules, tabular figures
- Standalone definition page uses a white article-style layout with serif reading text, drop cap, small caps, and a thin grey headline divider
- Rating tiles blend translucently with the paper-cream background
- Liquid glass floating layer: chart tooltips, venue name tips, the log table's filter menus, the year menu panel, the chart navigation pill, and the log and series table headers render as translucent glass with soft highlights, subtle depth, and capsule-style one-line tooltips
- Browsers that can't render the glass effect keep the flatter solid design
- Reduced-transparency and high-contrast preferences restore solid, high-contrast surfaces
- Responsive layouts step down from wide desktop to small phone widths

## Data

The film log is maintained in a personal spreadsheet, one sheet per year, and exported by a GitHub Actions workflow that can be run manually or triggered on a schedule from cron-job.org. Each sync targets the current year in New York time, falling back to the previous year until the new year's sheet has its first dated film row. The updater writes the year's data file and refreshes the manifest, so the previous year becomes the archive as soon as the new year takes over. Membership fees are tracked separately from per-screening prices, annual payments carrying their payment dates, then folded into the total-spending stat and year-over-year comparison logic.

A shorts program (one screening of several short films) is logged as a single row whose year cell lists every short's production year separated by commas (e.g. "2013, 2025, 2026"). The exported JSON carries that string through unchanged, and the dashboard parses the listed years wherever production years matter: the rating chart's New releases / Repertory split, the decade chart, and the log table's Year column, sorting, and decade filter.

A Chinese-language film is logged with its original and English titles in one cell, separated by " || " (e.g. "流浪地球 2 || The Wandering Earth 2"). The exporter fails the sync on a half-empty pair rather than export a broken title. The combined string carries through the JSON unchanged. The log table and the calendar tooltip show the English half in gray after the original title; every other view shows the original title alone.

A screening paid in a foreign currency is logged in the same price cell as an ISO currency code plus the local amount (e.g. "CNY50", "EUR14.50"). The exporter converts it to USD at the screening date's ECB reference rate via the Frankfurter API, with weekend and holiday screenings using the most recent business day's rate. The exported price stays in USD, so totals, comparisons, and sorting share one currency, while the original amount is kept alongside for the log table's local-price display. Fetched rates are cached in the committed `data/fx-rates.json`, so past conversions never drift across reruns and the sync survives API outages; a rate can be added there by hand if a currency falls outside ECB coverage. A screening synced before its date's rate has published converts provisionally at the latest available rate, and a later sync locks in the date's own rate. Any other text in a price cell fails the sync loudly rather than exporting a broken price.

## Deployment

The site is served by GitHub Pages at [jimsfilms.nyc](https://jimsfilms.nyc/), built from the `main` branch, so every push (including each data sync commit) deploys automatically.

A companion workflow, `retry-pages-deploy.yml`, watches the built-in Pages deployment and handles failures. When a deploy fails, it re-runs the failed job a few times with escalating backoff. Pages can occasionally wedge on a single commit and reject every re-run of it, so once the retries are exhausted the workflow pushes an empty "Redeploy Pages" commit to force a fresh deploy under a new SHA. If that commit also fails to deploy, the workflow stops and leaves a failed run in the Actions tab as the signal for manual attention. Before each retry it checks whether a newer commit has already deployed, so it never overwrites the site with stale content.
