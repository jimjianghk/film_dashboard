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

// The count in the site's headline face, Dashboard Sans Headline at weight 700, as its big stat numbers are. A widget can use
// only the iPhone's fonts, so each digit is its outline from fonts/sans-headline.woff2, drawn as 1 shape, and the digits are
// set by the font's own advances and its kerning pairs (as a browser applies them). Font units, y up from the baseline.
const HEADLINE = { upm: 1000, top: 713, bottom: -12,
  adv: [406, 265, 378, 390, 372, 389, 404, 352, 403, 404],
  kern: { "24": -3, "41": -12, "47": -12, "51": -4, "52": -2, "57": -2, "67": -2, "74": -39, "75": -2 },
  d: [
    "M21 169L21 531Q21 615 70 664Q119 712 203 712Q287 712 336 664Q385 615 385 531L385 169Q385 84 336 36Q287 -12 203 -12Q150 -12 108 10Q67 31 44 72Q21 113 21 169ZM240 162L240 538Q240 562 230 574Q221 586 203 586Q166 586 166 538L166 162Q166 138 176 126Q185 113 203 113Q221 113 230 126Q240 138 240 162Z",
    "M94 510L6 510L6 610Q70 612 98 636Q126 659 131 700L238 700L238 0L94 0Z",
    "M129 309Q175 367 196 404Q218 442 218 481L218 541Q218 589 181 589Q163 589 152 577Q142 565 142 542L142 425L13 445L13 543Q13 623 60 668Q107 712 192 712Q275 712 320 668Q365 625 365 538L365 502Q365 450 346 403Q327 356 301 318Q275 281 236 234Q209 198 193 172Q177 147 172 122L360 122L360 0L20 0L20 88Q20 126 35 164Q50 201 72 232Q93 263 129 309Z",
    "M15 151L15 251L149 251L149 161Q149 137 159 125Q169 113 187 113Q206 113 216 124Q227 136 227 159L227 266Q227 290 216 305Q204 320 177 320L150 320L150 425L177 425Q204 425 214 438Q225 452 225 476L225 542Q225 565 216 577Q207 589 188 589Q170 589 160 576Q149 563 149 540L149 479L15 479L15 546Q15 626 64 670Q112 713 195 713Q278 713 324 669Q370 625 370 543L370 502Q370 447 344 407Q317 367 249 355L249 385Q300 380 327 356Q354 333 364 300Q373 267 373 222L373 165Q373 109 350 70Q327 30 286 9Q244 -12 189 -12Q109 -12 62 31Q15 74 15 151Z",
    "M180 548L199 552L98 239L369 239L369 130L7 130L7 230L159 700L323 700L323 0L180 0Z",
    "M17 147L17 231L150 241L150 161Q150 137 160 125Q170 113 189 113Q208 113 218 124Q228 135 228 158L228 321Q228 344 218 356Q209 367 189 367Q174 367 163 356Q152 345 152 321L152 304L24 319L35 700L353 700L353 576L155 576L151 441Q183 481 246 481Q308 481 341 442Q374 402 374 335L374 160Q374 79 326 34Q277 -12 193 -12Q111 -12 64 30Q17 72 17 147Z",
    "M21 164L21 526Q21 614 72 663Q122 712 208 712Q291 712 334 670Q378 628 378 553L378 524L243 503L243 538Q243 562 234 574Q224 587 205 587Q166 587 166 538L166 424Q184 442 204 450Q225 459 252 459Q287 459 318 444Q348 428 367 395Q386 362 386 314L386 161Q386 80 336 34Q287 -12 201 -12Q120 -12 70 34Q21 81 21 164ZM241 159L241 296Q241 318 231 330Q221 342 203 342Q166 342 166 296L166 159Q166 136 176 124Q185 113 203 113Q221 113 231 124Q241 136 241 159Z",
    "M178 502Q191 538 206 576L5 576L5 700L344 700L344 601Q336 582 326 555Q298 480 278 406Q258 331 244 242Q231 152 231 59L231 0L86 0L86 19Q86 113 97 192Q108 272 126 344Q145 415 178 502Z",
    "M16 161L16 226Q16 279 36 316Q56 354 96 374Q59 393 41 426Q23 460 23 508L23 544Q23 595 45 633Q67 671 108 692Q148 713 202 713Q255 713 296 692Q336 671 358 633Q380 595 380 544L380 508Q380 460 362 426Q344 393 307 374Q347 354 367 316Q387 279 387 226L387 161Q387 108 364 68Q340 29 298 8Q256 -12 202 -12Q147 -12 105 8Q63 29 40 68Q16 108 16 161ZM240 156L240 268Q240 291 230 303Q220 315 202 315Q183 315 174 303Q164 291 164 268L164 156Q164 107 202 107Q220 107 230 120Q240 132 240 156ZM240 466L240 548Q240 570 230 582Q220 594 202 594Q183 594 174 582Q164 570 164 548L164 466Q164 444 174 432Q184 421 202 421Q220 421 230 433Q240 445 240 466Z",
    "M27 148L27 177L161 197L161 161Q161 137 171 125Q181 113 199 113Q238 113 238 161L238 277Q204 242 154 242Q119 242 88 258Q57 273 38 306Q18 338 18 387L18 539Q18 620 68 666Q118 712 204 712Q285 712 334 666Q383 620 383 536L383 174Q383 86 334 37Q285 -12 199 -12Q117 -12 72 30Q27 73 27 148ZM238 405L238 542Q238 565 228 576Q219 588 201 588Q183 588 174 576Q164 565 164 542L164 405Q164 382 174 370Q183 359 201 359Q238 359 238 405Z",
  ] };
// Each outline as Path steps, its x a share of the digit's advance and its y a share of the face's height, from the top.
const GLYPHS = HEADLINE.d.map((s, dg) => { const H = HEADLINE.top - HEADLINE.bottom, adv = HEADLINE.adv[dg];
  return [...s.matchAll(/([MLQCZ])([^MLQCZ]*)/g)].map(([, c, nums]) => [c, ...(nums.trim() ? nums.trim().split(/\s+/).map((u, k) => (k % 2 ? (HEADLINE.top - u) / H : u / adv)) : [])]); });
// A number in the headline face. em: the font size in points. Its bottom edge is the baseline, so that it sits on a text's baseline.
const numeral = (n, em, color, o = {}) => {
  const s = em / HEADLINE.upm, H = (HEADLINE.top - HEADLINE.bottom) * s, ds = String(n).split("").filter(c => c >= "0" && c <= "9").map(Number), parts = [];
  let x = 0;
  ds.forEach((dg, i) => { if (i) x += HEADLINE.kern[String(ds[i - 1]) + dg] || 0; parts.push(Path({ d: GLYPHS[dg], fill: color, width: HEADLINE.adv[dg] * s, height: H, offset: { x: x * s } })); x += HEADLINE.adv[dg]; });
  return ZStack({ align: "topLeading", width: x * s, height: H, frameAlign: "topLeading", accentable: true, ...o }, parts);
};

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
const badge = (r, size, font) => r ? Text(String(r), { font, weight: "bold", color: BADGE[r][1], background: BADGE[r][0], width: size, height: size, cornerRadius: size < 20 ? 4 : 6, textAlign: "center", label: "Rated " + r })
  : Text("–", { font, weight: "bold", color: ink, background: FAINT, width: size, height: size, cornerRadius: size < 20 ? 4 : 6, textAlign: "center", label: "Not rated" });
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
  const lines = [[]], GAP = Math.round(font * 0.9), AFTER = Math.round(font * 0.4);   // between screenings, and after a badge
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
// The paragraph at its size: 13 pt titles (the least the widget allows) beside 17 pt badges, 4 lines of 302 pt.
const PARA = { font: 13, badge: 17, lineH: 17, gap: 3, lines: 4, width: 302 };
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
    // The latest screenings that the medium paragraph holds: every size shows these.
    const latestFilms = films.slice(-20).reverse().map(f => ({ d: f.date, t: String(f.title).split(" || ")[0], v: String(f.venue || ""), r: f.rating >= 1 && f.rating <= 10 ? Math.round(f.rating) : null }));
    ctx.state.recent = latestFilms.slice(0, Math.max(1, flow(latestFilms, PARA.width, PARA.lines, PARA.font, PARA.badge).flat().filter(p => p.s == null).length));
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
    const big = (o = {}) => numeral(count, 44, ink, { label: count + " screenings", ...o });   // 44 pt: digits about 31 pt tall
    // The forecast: the site's year-end figure in its red, with its 70% margin. Before Mar 1 it waits; once the year is over the count is final.
    const fcLabel = over ? "Final count" : "On pace for";
    const fcValue = (font, small = 13) => over ? t("Year done", font, "semibold", { color: red })
      : !s.fc || s.fc.wait ? HStack({ spacing: 6, align: "baseline" }, t("–", font, "bold", { color: red }), second("from Mar 1", small))
      : HStack({ spacing: 4, align: "baseline", label: "On pace for " + Math.max(s.fc.n, count) + ", plus or minus " + s.fc.pm }, t(Math.max(s.fc.n, count), font, "bold", { color: red, contentTransition: "numericText" }), s.fc.pm ? second("±" + s.fc.pm, small) : null);

    if (f === "small") {
      const flip = to => Button({ action: "flip" }, Icon(to ? "list" : "x", { font: 17, color: ink, label: to ? "Latest screenings" : "Back to the count", width: 32, height: 32, frameAlign: "trailing" }));
      if (s.smallList) return latest(items.map(it => page(it, H - 68, ctx)), { ...root, padding: { horizontal: 4, bottom: 4 } }, flip(false));
      return ZStack({ ...root, align: "topTrailing", padding: { horizontal: 4, bottom: 4 } }, VStack({ align: "leading", spacing: 0, padding: { top: 4 }, ...FULL },
        second("Screenings", 15), big(), Spacer(), second(fcLabel, 13), fcValue(20)), flip(true));
    }
    if (f === "medium") {
      // 1 line: the count, then where the site's forecast has the year end. Under it, as many screenings as the lines hold.
      // The count in the headline face; the rest of the line in 1 style, on the count's baseline.
      const rest = over ? "screenings in " + s.year : !s.fc || s.fc.wait ? "so far, forecast from Mar 1" : "on pace for " + Math.max(s.fc.n, count) + (s.fc.pm ? " ±" + s.fc.pm : "");
      const HEAD = 36, head = HStack({ spacing: 10, align: "baseline", height: HEAD, label: count + " " + (rest.startsWith("on") ? "screenings, " + rest.replace("±", "plus or minus ") : rest) }, big(), second(rest, 17));
      const { font, badge: bs, lineH, gap } = PARA, most = Math.min(PARA.lines, Math.max(1, Math.floor((H - 40 - HEAD - 8 + gap) / (lineH + gap))));
      return VStack({ ...root, align: "leading", spacing: 8, frameAlign: "topLeading" }, head, paragraph(items, W - 40, most, font, bs, lineH, gap));
    }
    // large and extraLarge: the count and the forecast side by side, (extraLarge) the year in days, then the latest screenings.
    const xl = f === "extraLarge", topH = 61;
    const top = HStack({ align: "bottom", spacing: 16, height: topH }, VStack({ align: "leading", spacing: 2 }, second(s.year + " screenings", 15), big()), Spacer(),
      VStack({ align: "trailing", spacing: 2 }, second(fcLabel, 15), fcValue(28, 15)));
    let days = 0; for (let i = 0; i <= end; i++) if (s.days[i] > 0) days++;
    const extra = xl ? VStack({ align: "leading", spacing: 6 }, second(days + " of " + (end + 1) + " days at the cinema", 15), yearDots(s.days, s.year, end, { maxWidth: "infinity", height: 40, label: days + " days at the cinema" })) : null;
    const room = H - 40 - topH - 16 - (xl ? 64 + 16 : 0) - 32, h = room / Math.max(1, Math.min(7, Math.floor(room / 47)));
    return VStack({ ...root, align: "leading", spacing: 16 }, top, extra, latest(items.map(it => row(it, h, ctx))));
  },
};
