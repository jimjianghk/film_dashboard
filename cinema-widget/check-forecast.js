// The site's forecast code (from index.html on main) against the widget's, for every end data day of each forecast season.
// Checks that the widget forecasts exactly as the site does. From the repository root: node cinema-widget/check-forecast.js
// Optional arguments: INDEX_HTML WIDGET_JS DATA_DIR (default index.html, cinema-widget/forecast/widget.js, data). Exits 1 on any difference.
const fs = require("fs"), path = require("path"), [html = "index.html", js = "cinema-widget/forecast/widget.js", live = "data"] = process.argv.slice(2);
const site = fs.readFileSync(html, "utf8"), wsrc = fs.readFileSync(js, "utf8");
const slice = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error("marker: " + a + " / " + b); return s.slice(i, j); };
const read = f => JSON.parse(fs.readFileSync(path.join(live, path.basename(f))));
const manifest = read("manifest.json");

// The site, as it runs in the browser: its own functions, its file list, and a fetch that reads the same files.
const siteCode = slice(site, "const PARTIAL_YEARS = {", "const logStartOf") + slice(site, "const normalizeYearPoint", "// ====== MEMORIAL LANDING") + slice(site, "function formatForecastMargin", "// All-years mode");
const SITE = new Function("DATA_FILES_BY_YEAR", "fetch", siteCode + "; return { loadForecastPastYears, forecastYear, formatForecastMargin, CUM_EXCLUDED_YEARS };")(
  manifest.years, f => Promise.resolve({ ok: true, json: () => Promise.resolve(read(f)) }));

// The widget: its own functions, and its own choice of past years.
const widgetCode = slice(wsrc, "const EXCLUDED", "\n\n") + slice(wsrc, "const DAY = 86400000;", "const FULL") + wsrc.split("\n").find(l => l.startsWith("const iso = ")) + "\n" + slice(wsrc, "const point = ", "// New York's midnight");
const W = new Function(widgetCode + "; return { EXCLUDED, runningOf, forecast, sayMargin, dayAt, dayOf, iso };")();

(async () => {
  console.log("site excludes", SITE.CUM_EXCLUDED_YEARS.join(", "), "| widget excludes", W.EXCLUDED.join(", "));
  let checked = 0, differ = 0;
  const last = Math.max(...Object.keys(manifest.years).map(Number).filter(y => y < +manifest.defaultYear));
  for (const year of Object.keys(manifest.years).map(Number).filter(y => y >= 2022 && y <= last)) {
    const films = read("data-" + year + ".json").films;
    const siteLists = await SITE.loadForecastPastYears(String(year));
    const archive = Object.keys(manifest.years).map(Number).filter(y => y < year && !W.EXCLUDED.includes(y)).sort();
    const widgetPast = archive.map(y => W.runningOf(read("data-" + y + ".json").films));
    if (siteLists.length !== widgetPast.length) console.log(year, "pools differ:", siteLists.length, "vs", widgetPast.length);
    for (let day = W.dayAt(year, 3, 1); day < W.dayAt(year, 12, 31); day++) {
      const cutoff = W.iso(day), now = films.filter(f => f.date <= cutoff).length;
      const s = SITE.forecastYear(films, String(year), cutoff, siteLists), w = W.forecast(now, year, day, widgetPast);
      const a = s ? Math.round(s.central[s.central.length - 1]) + "±" + SITE.formatForecastMargin(s.margin[s.margin.length - 1]) : "none";
      const b = w ? w.n + "±" + W.sayMargin(w.margin) : "none";
      checked++;
      if (a !== b) { differ++; if (differ <= 10) console.log("DIFFER", cutoff, "site", a, "widget", b); }
    }
    const last = W.iso(W.dayAt(year, 12, 30)), s = SITE.forecastYear(films, String(year), last, siteLists);
    console.log(year, "pool", siteLists.length, "years; Dec 30:", Math.round(s.central.at(-1)) + "±" + SITE.formatForecastMargin(s.margin.at(-1)));
  }
  console.log(checked, "end data days checked,", differ, "differ");
  process.exitCode = differ ? 1 : 0;
})();
