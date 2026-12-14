// Cinema log: the year's screenings so far, the site's year-end forecast, and the latest screenings, from jimsfilms.nyc.
const SITE = "https://jimsfilms.nyc/", LOG = SITE + "#sec-log", NY = "America/New_York";
const SHORT = { METRO: "Metrograph", MOMA: "MoMA", FLC: "Lincoln Ctr", AMC68: "AMC Lincoln", IFC: "IFC Center", AMC42: "AMC Empire", PARIS: "The Paris", FORUM: "Film Forum", BAM: "BAM", MOMI: "MoMI",
  QUAD: "Quad Cinema", JAPSO: "Japan Soc.", ROXY: "Roxy Cinema", ANTHO: "Anthology", SVA: "SVA Theatre", CVILL: "Cinema Vlg", AMC31: "Kips Bay", REG13: "Regal Union", ANGEL: "Angelika",
  NITEP: "Nitehawk PP", NITEW: "Nitehawk WB", MET: "The Met", AMC34: "AMC 34th St", VEAST: "Village E.", LOOK: "Look W57", AMC84: "AMC 84th St", AMC11: "AMC Village", WHITBY: "Whitby",
  BEACON: "Beacon", ALAMOM: "Alamo", SYMPH: "Symphony", LENFE: "Lenfest", TC: "TC Columbia", LAND: "Landmark 57", SKIR: "Skirball", OTHER: "Elsewhere" };
// The site's rating scale, 1 deep red to 10 deep navy, each with an ink that reads on it.
const BADGE = [null, ["#AF1812", "#FFFFFF"], ["#D22D27", "#FFFFFF"], ["#CB4139", "#FFFFFF"], ["#EF7A70", "#3A0906"], ["#F4A99A", "#8A130F"],
  ["#A8C3DC", "#1F2E7A"], ["#7A9FCB", "#0F1A4A"], ["#4E70AF", "#FFFFFF"], ["#35519F", "#FFFFFF"], ["#1F2E7A", "#FFFFFF"]];
const STEP = [0, 0.45, 0.75, 1];   // a day with 0, 1, 2, 3+ screenings
const COVID = [2020, 2021];        // the site keeps these out of the forecast

// from start.js, as they are
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };

// The site's colors: its paper, ink, dim text and signature red.
const ground = { light: "#EBE9DC", dark: "#1A1917" }, ink = { light: "#121212", dark: "#EDEBE2" }, gray = { light: "#5A564D", dark: "#B4AFA3" }, red = { light: "#D8232A", dark: "#FF5A4F" };
const FAINT = { light: "#1212121F", dark: "#EDEBE229" };
const root = { containerBackground: { linear: [ground, ground] }, tint: red, color: ink, lineGap: 3, padding: 4, ...FULL };
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
const second = (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o });
const LEFT = { textAlign: "leading", maxWidth: "infinity", frameAlign: "leading" };
const place = code => SHORT[code] || String(code || "");
const shortDay = (d, ctx) => sayDay(dayOf(d), ctx.locale, { month: "short", day: "numeric" });
const iso = day => { const p = partsOf(day); return p.year + "-" + String(p.month).padStart(2, "0") + "-" + String(p.n).padStart(2, "0"); };

// The site's "end data day": today in New York once a film is logged, else yesterday. A year that is over ends on Dec 31.
const endIndex = (days, year, now) => { const n = days.length; let end = Math.min(dayOf(now, NY) - dayAt(year, 1, 1), n - 1); if (end < n - 1 && !(days[end] > 0)) end--; return Math.max(0, end); };

// The site's forecast, as index.html has it: for each day to Dec 31, each past year gives a pace estimate (this year's count
// scaled by how that year grew from the same date) and a remainder estimate (this year's count plus what that year added);
// their means blend by inverse prediction variance, and the margin is a 70% Student-t prediction interval.
const point = ds => (ds.slice(5, 10) === "02-29" ? "02-28" : ds.slice(5, 10));
const T70 = { 1: 1.963, 2: 1.386, 3: 1.250, 4: 1.190, 5: 1.156, 6: 1.134, 7: 1.119, 8: 1.108, 9: 1.100, 10: 1.093 };
const forecast = (now, year, cut, pastPoints) => {
  const cp = point(iso(cut)), ys = pastPoints.map(points => ({ points, at: points.filter(p => p <= cp).length, seen: 0 })).filter(y => y.at);
  if (!now || !ys.length) return null;
  const n = ys.length, tCrit = T70[n - 1] || 1.036 + 0.57 / (n - 1), mean = v => v.reduce((s, x) => s + x, 0) / v.length;
  const predVar = v => { const m = mean(v); return (v.reduce((s, x) => s + (x - m) ** 2, 0) / (v.length - 1)) * (1 + 1 / v.length); };
  let est = now, half = 0;
  for (let day = cut + 1; day <= dayAt(year, 12, 31); day++) {
    const key = point(iso(day)), counts = ys.map(y => { while (y.seen < y.points.length && y.points[y.seen] <= key) y.seen++; return y.seen; });
    const pace = counts.map((c, k) => now * c / ys[k].at), rest = counts.map((c, k) => now + c - ys[k].at);
    let e = mean(pace); half = 0;
    if (n > 1) { const pv = predVar(pace), rm = mean(rest), rv = predVar(rest);
      if (pv > 0 && rv > 0) { const w = (1 / pv) / (1 / pv + 1 / rv); e = mean(pace) * w + rm * (1 - w); half = tCrit * Math.sqrt(predVar(pace.map((v, k) => w * v + (1 - w) * rest[k]))); }
      else if (rv === 0 && pv > 0) e = rm; }
    est = Math.max(est, e);   // a count never falls
  }
  return { n: Math.round(est), pm: Math.round(half) };
};

// The rows: the rating in the site's colors, then the title and the date and venue. Each opens the log.
const badge = (r, size, font) => r ? Text(String(r), { font, weight: "bold", color: BADGE[r][1], background: BADGE[r][0], width: size, height: size, cornerRadius: 6, textAlign: "center", label: "Rated " + r })
  : Text("–", { font, weight: "bold", color: ink, background: FAINT, width: size, height: size, cornerRadius: 6, textAlign: "center", label: "Not rated" });
const fits = (s, font, w) => s.length * font * 0.62 <= w;
// medium: a title that fits 1 line has its date and venue under it; a longer one takes both lines.
const card = (it, h, w, ctx) => { const full = shortDay(it.d, ctx) + " · " + place(it.v), meta = fits(full, 13, w) ? full : place(it.v), one = fits(it.t, 13, w);
  return Link(LOG, HStack({ spacing: 10, height: h, maxWidth: "infinity" }, badge(it.r, 24, 13),
    VStack({ align: "leading", spacing: 2, maxWidth: "infinity" }, t(it.t, 13, "semibold", { lineLimit: one ? 1 : 2, ...LEFT }), one ? second(meta, 13, LEFT) : null))); };
// medium: the latest screenings as 1 paragraph, each its rating then its title, titles wrapping from line to line.
// A widget lays out no such run of text and badges, so the lines are set here: each word is measured by the shapes of its
// letters, a little wide, so that no line runs out. A screening that would spill past the last line is left out whole.
const NARROW = "ijl.,:;'’!|", SEMI = "frtI-", WIDE = "mwMW@&", CJK = /[⺀-鿿가-힯豈-﫿＀-￯]/;
const widthOf = (s, font) => { let w = 0; for (const ch of s) w += CJK.test(ch) ? 1 : ch === " " || NARROW.includes(ch) ? 0.28 : SEMI.includes(ch) ? 0.4 : WIDE.includes(ch) ? 0.86 : /[A-Z]/.test(ch) ? 0.68 : /[0-9]/.test(ch) ? 0.62 : 0.56; return w * font * 1.06; };
const wordsOf = title => title.split(/\s+/).filter(Boolean).flatMap(w => (CJK.test(w) ? [...w].map((ch, i) => ({ s: ch, join: i ? "" : " " })) : [{ s: w, join: " " }]));
const flow = (items, width, most, font, bs) => {
  const lines = [[]], GAP = 14, AFTER = 6;
  let x = 0;
  for (const it of items) {
    const keep = lines.map(l => l.map(p => ({ ...p }))), keepX = x, words = wordsOf(it.t);
    if (!words.length) continue;
    if (x && x + GAP + bs + AFTER + widthOf(words[0].s, font) > width) { lines.push([]); x = 0; }
    lines[lines.length - 1].push({ r: it.r, lead: x ? GAP : 0 }); x += (x ? GAP : 0) + bs;
    let seg = null;
    for (const w of words) {
      let lead = seg ? widthOf(w.join, font) : AFTER;
      if (x + lead + widthOf(w.s, font) > width) { lines.push([]); x = 0; seg = null; lead = 0; }
      if (seg) seg.s += w.join + w.s; else lines[lines.length - 1].push(seg = { s: w.s, lead });
      x += lead + widthOf(w.s, font);
    }
    if (lines.length > most) { lines.length = 0; lines.push(...keep); x = keepX; break; }
  }
  return lines.filter(l => l.length);
};
const paragraph = (items, width, most, font, bs, lineH, gap) => Link(LOG, VStack({ align: "leading", spacing: gap, maxWidth: "infinity", frameAlign: "topLeading", label: "Latest screenings" },
  flow(items, width, most, font, bs).map(line => HStack({ spacing: 0, height: lineH, maxWidth: "infinity", frameAlign: "leading" },
    line.map(p => (p.s == null ? HStack({ padding: { leading: p.lead } }, badge(p.r, bs, 13)) : t(p.s, font, "medium", { padding: { leading: p.lead } })))))));
// small: 1 screening a page. large: a line of the log, as the site's table.
const page = (it, h, ctx) => Link(LOG, VStack({ align: "leading", spacing: 4, height: h, maxWidth: "infinity" }, t(it.t, 13, "semibold", { lineLimit: 3, ...LEFT }), Spacer({ minLength: 0 }),
  HStack({ spacing: 8 }, badge(it.r, 28, 15), VStack({ align: "leading", spacing: 0 }, second(shortDay(it.d, ctx), 13), second(place(it.v), 13)))));
const row = (it, h, ctx) => Link(LOG, HStack({ spacing: 12, height: h, maxWidth: "infinity" }, badge(it.r, 28, 15), t(it.t, 13, "semibold", { lineLimit: 2, ...LEFT }),
  VStack({ align: "trailing", spacing: 0, width: 88 }, second(shortDay(it.d, ctx), 13), second(place(it.v), 13))));
const latest = (rows, o = {}, corner = Button({ action: "refresh" }, Icon("arrow-clockwise", { label: "Refresh", font: 17, color: gray, width: 32, height: 32, frameAlign: "trailing" }))) =>
  ZStack({ align: "topTrailing", ...o }, List({ id: "latest", spacing: 0 }, Header({ height: 32, padding: { trailing: 32 } }, t("Latest", 17, "semibold", { minScale: 0.7, ...LEFT })), rows), corner);

// The year in days, as the site's calendar. A day to come is empty.
const yearDots = (days, year, end, o = {}) => { const jan1 = dayAt(year, 1, 1), first = jan1 - partsOf(jan1).weekday, last = dayAt(year, 12, 31) + 6 - partsOf(dayAt(year, 12, 31)).weekday, data = [];
  for (let d = first; d <= last; d++) { const i = d - jan1; data.push(i < 0 || i >= days.length ? null : i > end ? 0 : STEP[Math.min(days[i], 3)]); }
  return Dots({ data, rows: 7, gap: 0.3, shape: "rounded", color: red, today: jan1 + end - first, ...o }); };

widget = {
  layout: 2,
  initialState: { year: null, days: null, recent: [], fc: null },
  refreshMinutes: 60,
  async load(ctx) {
    const get = async path => { const r = await fetch(SITE + path); if (!r.ok) throw new Error("jimsfilms.nyc answered " + r.status); return r.json(); };
    const m = await get("data/manifest.json"), year = +(m && m.defaultYear), file = m && m.years && m.years[year];
    if (!year || !file) throw new Error("No year in the manifest");
    const cur = await get(file);
    if (!cur || !Array.isArray(cur.films)) throw new Error("No films in the log");
    const films = cur.films.filter(f => f && f.date && f.title).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    const jan1 = dayAt(year, 1, 1), days = new Array(dayAt(year + 1, 1, 1) - jan1).fill(0);
    for (const f of films) { const i = dayOf(f.date) - jan1; if (i >= 0 && i < days.length) days[i]++; }
    const end = endIndex(days, year, ctx.now), cut = jan1 + end, now = days.slice(0, end + 1).reduce((s, v) => s + v, 0);
    // Past years: their same-date keys, kept in storage, as they never change. The site's archive years but 2020 and 2021, and 2017 to 2019.
    const archive = Object.keys(m.years).map(Number).filter(y => y < year && !COVID.includes(y)).sort(), key = year + ":" + archive.join(",");
    let past = storage.get("pastPoints", null);
    if (!past || past.key !== key) {
      const lists = await Promise.all(archive.map(y => get(m.years[y]).then(d => (d && Array.isArray(d.films) ? d.films.filter(f => f && f.date).map(f => point(f.date)).sort() : null)).catch(() => null)));
      const history = await get("data/history-counts.json").catch(() => null), months = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
      const old = history ? Object.values(history).map(cum => { const out = []; let doy = 0;
        months.forEach((len, mo) => { for (let d = 1; d <= len; d++, doy++) { const added = (cum[doy] || 0) - (doy ? cum[doy - 1] || 0 : 0); for (let k = 0; k < added; k++) out.push(String(mo + 1).padStart(2, "0") + "-" + String(d).padStart(2, "0")); } });
        return out; }).filter(a => a.length) : [];
      past = { key, lists: lists.filter(Boolean).concat(old) };
      storage.set("pastPoints", past);
    }
    // As the site: a forecast from Mar 1, and none once the year is over.
    ctx.state.fc = cut < dayAt(year, 3, 1) ? { wait: true } : end >= days.length - 1 ? null : forecast(now, year, cut, past.lists);
    ctx.state.year = year;
    ctx.state.days = days;
    // The latest screenings that the medium paragraph holds (3 lines of 302 pt): every size shows these.
    const latestFilms = films.slice(-20).reverse().map(f => ({ d: f.date, t: String(f.title).split(" || ")[0], v: String(f.venue || ""), r: f.rating >= 1 && f.rating <= 10 ? Math.round(f.rating) : null }));
    ctx.state.recent = latestFilms.slice(0, Math.max(1, flow(latestFilms, 302, 3, 15, 20).flat().filter(p => p.s == null).length));
  },
  actions: {
    async refresh(ctx) { await widget.load(ctx); },
    flip(ctx) { ctx.state.smallList = !ctx.state.smallList; },   // small turns between the count and the latest screenings
  },
  leftOut: { small: ["refresh"], medium: ["refresh", "flip"], large: ["flip"], extraLarge: ["flip"] },
  render(ctx) {
    const s = ctx.state, f = ctx.family, W = ctx.width, H = ctx.height;
    if (!s.year || !s.days) return VStack({ ...root, align: "leading", spacing: 0 }, Icon("ticket", { font: f === "small" ? 34 : 48, style: "duotone", color: ink, fill: red, label: "Cinema" }), Spacer(),
      t("Cinema log", f === "small" ? 17 : 20, "semibold"), second("One moment", 15, { padding: { top: 4 } }));
    const items = s.recent || [], end = endIndex(s.days, s.year, ctx.now), count = s.days.slice(0, end + 1).reduce((a, v) => a + v, 0), over = end >= s.days.length - 1;
    const big = (font, o = {}) => t(count, font, "bold", { contentTransition: "numericText", accentable: true, ...o });
    // The forecast: the site's year-end figure in its red, with its 70% margin. Before Mar 1 it waits; once the year is over the count is final.
    const fcLabel = over ? "Final count" : "On pace for";
    const fcValue = (font, small = 13) => over ? t("Year done", font, "semibold", { color: red })
      : !s.fc || s.fc.wait ? HStack({ spacing: 6, align: "baseline" }, t("–", font, "bold", { color: red }), second("from Mar 1", small))
      : HStack({ spacing: 4, align: "baseline", label: "On pace for " + Math.max(s.fc.n, count) + ", plus or minus " + s.fc.pm }, t(Math.max(s.fc.n, count), font, "bold", { color: red, contentTransition: "numericText" }), s.fc.pm ? second("±" + s.fc.pm, small) : null);

    if (f === "small") {
      const flip = to => Button({ action: "flip" }, Icon(to ? "list" : "x", { font: 17, color: ink, label: to ? "Latest screenings" : "Back to the count", width: 32, height: 32, frameAlign: "trailing" }));
      if (s.smallList) return latest(items.map(it => page(it, H - 68, ctx)), { ...root, padding: { horizontal: 4, bottom: 4 } }, flip(false));
      return ZStack({ ...root, align: "topTrailing", padding: { horizontal: 4, bottom: 4 } }, VStack({ align: "leading", spacing: 0, padding: { top: 4 }, ...FULL },
        second("Screenings", 15), big(34), Spacer(), second(fcLabel, 13), fcValue(20)), flip(true));
    }
    if (f === "medium") {
      // 1 line: the count, then where the site's forecast has the year end. Under it, as many screenings as the lines hold.
      const pace = over ? [second("screenings in " + s.year, 17, { padding: { leading: 8 } })]
        : !s.fc || s.fc.wait ? [second("so far, forecast from Mar 1", 17, { padding: { leading: 8 } })]
        : [second("on pace for", 17, { padding: { leading: 8, trailing: 6 } }), t(Math.max(s.fc.n, count), 17, "bold", { color: red, contentTransition: "numericText" }), s.fc.pm ? second("±" + s.fc.pm, 13, { padding: { leading: 4 } }) : null];
      const head = HStack({ spacing: 0, align: "baseline", height: 41, label: over ? count + " screenings in " + s.year : !s.fc || s.fc.wait ? count + " screenings so far" : count + " screenings, on pace for " + Math.max(s.fc.n, count) + ", plus or minus " + s.fc.pm }, big(34), pace);
      const lineH = 20, gap = 4, most = Math.max(1, Math.floor((H - 40 - 41 - 10 + gap) / (lineH + gap)));
      return VStack({ ...root, align: "leading", spacing: 10, frameAlign: "topLeading" }, head, paragraph(items, W - 40, most, 15, lineH, lineH, gap));
    }
    // large and extraLarge: the count and the forecast side by side, (extraLarge) the year in days, then the latest screenings.
    const xl = f === "extraLarge", topH = 61;
    const top = HStack({ align: "bottom", spacing: 16, height: topH }, VStack({ align: "leading", spacing: 2 }, second(s.year + " screenings", 15), big(34)), Spacer(),
      VStack({ align: "trailing", spacing: 2 }, second(fcLabel, 15), fcValue(28, 15)));
    let days = 0; for (let i = 0; i <= end; i++) if (s.days[i] > 0) days++;
    const extra = xl ? VStack({ align: "leading", spacing: 6 }, second(days + " of " + (end + 1) + " days at the cinema", 15), yearDots(s.days, s.year, end, { maxWidth: "infinity", height: 40, label: days + " days at the cinema" })) : null;
    const room = H - 40 - topH - 16 - (xl ? 64 + 16 : 0) - 32, h = room / Math.max(1, Math.min(7, Math.floor(room / 47)));
    return VStack({ ...root, align: "leading", spacing: 16 }, top, extra, latest(items.map(it => row(it, h, ctx))));
  },
};
