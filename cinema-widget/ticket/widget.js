// Cinema log: this year's screenings against last year's on the same date, and the latest screenings, from jimsfilms.nyc.
const DESIGN = "ticket";   // line | ticket | days
const SITE = "https://jimsfilms.nyc/", LOG = SITE + "#sec-log", NY = "America/New_York";
const SHORT = { METRO: "Metrograph", MOMA: "MoMA", FLC: "Lincoln Ctr", AMC68: "AMC Lincoln", IFC: "IFC Center", AMC42: "AMC Empire", PARIS: "The Paris", FORUM: "Film Forum", BAM: "BAM", MOMI: "MoMI",
  QUAD: "Quad Cinema", JAPSO: "Japan Soc.", ROXY: "Roxy Cinema", ANTHO: "Anthology", SVA: "SVA Theatre", CVILL: "Cinema Vlg", AMC31: "Kips Bay", REG13: "Regal Union", ANGEL: "Angelika",
  NITEP: "Nitehawk PP", NITEW: "Nitehawk WB", MET: "The Met", AMC34: "AMC 34th St", VEAST: "Village E.", LOOK: "Look W57", AMC84: "AMC 84th St", AMC11: "AMC Village", WHITBY: "Whitby",
  BEACON: "Beacon", ALAMOM: "Alamo", SYMPH: "Symphony", LENFE: "Lenfest", TC: "TC Columbia", LAND: "Landmark 57", SKIR: "Skirball", OTHER: "Elsewhere" };
// The site's rating scale, 1 deep red to 10 deep navy, each with an ink that reads on it.
const BADGE = [null, ["#AF1812", "#FFFFFF"], ["#D22D27", "#FFFFFF"], ["#CB4139", "#FFFFFF"], ["#EF7A70", "#3A0906"], ["#F4A99A", "#8A130F"],
  ["#A8C3DC", "#1F2E7A"], ["#7A9FCB", "#0F1A4A"], ["#4E70AF", "#FFFFFF"], ["#35519F", "#FFFFFF"], ["#1F2E7A", "#FFFFFF"]];
const STEP = [0, 0.45, 0.75, 1];   // a day with 0, 1, 2, 3+ screenings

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
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o = {}) => Button({ action, args }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o })),
    quiet: (label, action, args, o = {}) => Button({ action, args }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o })),
    round: (icon, label, action, args, o = {}) => Button({ action, args }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o })),
    tile: (name, o = {}) => Icon(name, { font: 20, color: accent, width: 36, height: 36, background: well, cornerRadius: 12, ...o }),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    pair: (title, line, font = 15, o = {}) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" }, t(title, font, "semibold", o), line ? t(line, font, "regular", { color: gray, ...o }) : null),
    chip: (value, font = 15, o = {}) => t(value, font, "bold", { color: ground, background: accent, cornerRadius: 10, height: 36, padding: { horizontal: 8 }, ...o }),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

const INK = { light: "#121212", dark: "#F2F0EA" }, GRAY = { light: "#121212B3", dark: "#F2F0EAB3" }, MUTED = { light: "#1212129E", dark: "#F2F0EA8C" };
const LOOKS = {
  line: { ground: { light: "#FFFFFF", dark: "#141414" }, well: { light: "#F2F0EA", dark: "#262523" }, ink: INK, gray: GRAY, muted: MUTED, accent: { light: "#D8232A", dark: "#FF5A4F" } },
  ticket: { ground: { light: "#F7F3EA", dark: "#1B1917" }, well: { light: "#ECE6D8", dark: "#2A2724" }, ink: INK, gray: GRAY, muted: MUTED, accent: { light: "#C81E25", dark: "#FF5A4F" } },
  days: { ground: { light: "#EBE9DC", dark: "#191815" }, well: { light: "#DEDBCB", dark: "#2A2825" }, ink: INK, gray: GRAY, muted: MUTED, accent: { light: "#D8232A", dark: "#FF5A4F" } },
};
const { ink, accent, t, second, round, root } = system(LOOKS[DESIGN]);
const FAINT = { light: "#1212121F", dark: "#F2F0EA29" }, PAST = { light: "#12121240", dark: "#F2F0EA4D" };
const THISYEAR = "#D8232A", LASTYEAR = "#A9A498";   // the 2 lines of the running total, plain colors that read in both modes
const STUB = "#C81E25", PAPER = "#FFF8F0";   // the ticket and its print, the same in both modes
const LEFT = { textAlign: "leading", maxWidth: "infinity", frameAlign: "leading" };
const place = code => SHORT[code] || String(code || "");

// What the numbers say, on the site's "end data day": today in New York once a film is logged, else yesterday.
const facts = ctx => {
  const s = ctx.state, y = s.year, n = s.days.length, jan1 = dayAt(y, 1, 1);
  let end = Math.min(dayOf(ctx.now, NY) - jan1, n - 1);
  if (end < n - 1 && !(s.days[end] > 0)) end--;
  end = Math.max(0, end);
  const run = a => { let c = 0; return a.map(v => (c += v)); };
  const cum = run(s.days), count = cum[end], p = partsOf(jan1 + end), prev = s.prev ? run(s.prev) : null;
  const at = prev ? prev[Math.min(dayAt(y - 1, p.month, p.month === 2 && p.n === 29 ? 28 : p.n) - dayAt(y - 1, 1, 1), prev.length - 1)] : null;
  const diff = at == null ? null : count - at;
  let days = 0; for (let i = 0; i <= end; i++) if (s.days[i] > 0) days++;
  const versus = diff == null ? days + " days out" : diff === 0 ? "Level with " + (y - 1) : (diff > 0 ? "+" : "−") + Math.abs(diff) + " vs. " + (y - 1);
  return { y, end, cum, prev, count, at, diff, days, versus, top: Math.max(count, at || 0) };
};

// The running total: this year in red over last year in gray, both to the same date, on 1 scale. 1 point a week, and the last day.
const weekly = (a, last) => { const out = []; for (let i = 0; i <= last; i += 7) out.push(a[i]); if (last % 7) out.push(a[last]); return out; };
const runChart = (F, h, o = {}) => { const line = (data, color, more = {}) => Chart({ type: "line", data, color, xAxis: false, yAxis: false, legend: false, domain: [0, Math.max(1, F.top)], lineWidth: 2.5, height: h, maxWidth: "infinity", ...more });
  return ZStack({ maxWidth: "infinity", label: "Running total: " + F.count + " screenings in " + F.y + (F.at == null ? "" : ", " + F.at + " by this date in " + (F.y - 1)), ...o },
    F.prev ? line(weekly(F.prev, F.end), LASTYEAR) : null, line(weekly(F.cum, F.end), THISYEAR, { mark: { at: -1, dot: 7 } })); };

// The year in days, week by week, as the site's calendar. A day to come is empty.
const dayDots = (F, s, weeks, o = {}) => {
  const jan1 = dayAt(F.y, 1, 1), endDay = jan1 + F.end, last = weeks ? endDay + 6 - partsOf(endDay).weekday : dayAt(F.y, 12, 31) + 6 - partsOf(dayAt(F.y, 12, 31)).weekday;
  const first = weeks ? last - weeks * 7 + 1 : jan1 - partsOf(jan1).weekday, data = [];
  for (let d = first; d <= last; d++) { const i = d - jan1; data.push(i < 0 || i >= s.days.length ? null : i > F.end ? 0 : STEP[Math.min(s.days[i], 3)]); }
  return Dots({ data, rows: 7, gap: 0.3, shape: "rounded", color: accent, today: endDay - first, label: F.days + " days at the cinema", ...o });
};

// The ticket: 1 shape with a notch in each side, its print inside.
const notched = (w, h, r = 8) => { const x = r / w, y = r / h, k = 0.5523, m = 0.5;
  return [["M", 0, 0], ["L", 1, 0], ["L", 1, m - y], ["C", 1 - k * x, m - y, 1 - x, m - k * y, 1 - x, m], ["C", 1 - x, m + k * y, 1 - k * x, m + y, 1, m + y], ["L", 1, 1], ["L", 0, 1],
    ["L", 0, m + y], ["C", k * x, m + y, x, m + k * y, x, m], ["C", x, m - k * y, k * x, m - y, 0, m - y], ["Z"]]; };
const ticket = (w, h, o, ...kids) => ZStack({ width: w, height: h, cornerRadius: 12, ...o }, Path({ d: notched(w, h), fill: STUB, width: w, height: h }), kids);
const print = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: PAPER, lineLimit: 1, ...o });
const tear = h => Path({ d: [["M", 0.5, 0], ["L", 0.5, 1]], stroke: PAPER, lineWidth: 1.5, dash: [3, 4], opacity: 0.6, width: 2, height: h });

// The rows: the rating in the site's colors, then the title over the date and the venue. Each opens the log.
const badge = (r, size, font) => r ? Text(String(r), { font, weight: "bold", color: BADGE[r][1], background: BADGE[r][0], width: size, height: size, cornerRadius: 6, textAlign: "center", label: "Rated " + r })
  : Text("–", { font, weight: "bold", color: ink, background: FAINT, width: size, height: size, cornerRadius: 6, textAlign: "center", label: "Not rated" });
const card = (it, h, ctx) => Link(LOG, VStack({ align: "leading", spacing: 8, height: h, maxWidth: "infinity", frameAlign: "topLeading" }, t(it.t, 15, "semibold", { lineLimit: 3, ...LEFT }),
  HStack({ spacing: 8 }, badge(it.r, 22, 13), second(sayDay(dayOf(it.d), ctx.locale, { month: "short", day: "numeric" }), 13, { fixedSize: true }), second(place(it.v), 13, LEFT))));
const shortDay = (d, ctx) => sayDay(dayOf(d), ctx.locale, { month: "short", day: "numeric" });
// small: 1 screening a page, its title on top, the rating with date and venue at the bottom.
const page = (it, h, ctx) => Link(LOG, VStack({ align: "leading", spacing: 4, height: h, maxWidth: "infinity" }, t(it.t, 13, "semibold", { lineLimit: 3, ...LEFT }), Spacer({ minLength: 0 }),
  HStack({ spacing: 8 }, badge(it.r, 28, 15), VStack({ align: "leading", spacing: 0 }, second(shortDay(it.d, ctx), 13), second(place(it.v), 13)))));
// large and extraLarge: a line of the log, as the site's table: rating, title, then date over venue.
const row = (it, h, ctx) => Link(LOG, HStack({ spacing: 12, height: h, maxWidth: "infinity" }, badge(it.r, 28, 15), t(it.t, 13, "semibold", { lineLimit: 2, ...LEFT }),
  VStack({ align: "trailing", spacing: 0, width: 88 }, second(shortDay(it.d, ctx), 13), second(place(it.v), 13))));
const fill = room => { const n = Math.max(1, Math.min(7, Math.floor(room / 47))); return room / n; };
const latest = (rows, o = {}, title = "Latest", corner = round("arrow-clockwise", "Refresh", "refresh", {}, { frameAlign: "trailing" })) => ZStack({ align: "topTrailing", ...o },
  List({ id: "latest", spacing: 0 }, Header({ height: 32, padding: { trailing: 32 } }, t(title, 17, "semibold", { minScale: 0.7, ...LEFT })), rows), corner);

widget = {
  layout: 2,
  initialState: { year: null, days: null, prev: null, recent: [] },
  refreshMinutes: 60,
  async load(ctx) {
    const get = async path => { const r = await fetch(SITE + path); if (!r.ok) throw new Error("jimsfilms.nyc answered " + r.status); return r.json(); };
    const m = await get("data/manifest.json"), year = +(m && m.defaultYear), file = m && m.years && m.years[year];
    if (!year || !file) throw new Error("No year in the manifest");
    const last = m.years[year - 1], [cur, prev] = await Promise.all([get(file), last ? get(last).catch(() => null) : null]);
    if (!cur || !Array.isArray(cur.films)) throw new Error("No films in the log");
    const perDay = (films, y) => { const jan1 = dayAt(y, 1, 1), a = new Array(dayAt(y + 1, 1, 1) - jan1).fill(0); for (const f of films) { const i = dayOf(f && f.date) - jan1; if (i >= 0 && i < a.length) a[i]++; } return a; };
    const films = cur.films.filter(f => f && f.date && f.title).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    ctx.state.year = year;
    ctx.state.days = perDay(films, year);
    ctx.state.prev = prev && Array.isArray(prev.films) ? perDay(prev.films, year - 1) : null;
    ctx.state.recent = films.slice(-20).reverse().map(f => ({ d: f.date, t: String(f.title).split(" || ")[0], v: String(f.venue || ""), r: f.rating >= 1 && f.rating <= 10 ? Math.round(f.rating) : null }));
  },
  actions: {
    async refresh(ctx) { await widget.load(ctx); },
    flip(ctx) { ctx.state.smallList = !ctx.state.smallList; },   // small turns between the count and the latest screenings
  },
  leftOut: { small: ["refresh"], medium: ["flip"], large: ["flip"], extraLarge: ["flip"] },
  render(ctx) {
    const s = ctx.state, f = ctx.family, W = ctx.width, H = ctx.height;
    if (!s.year || !s.days) return VStack({ ...root, align: "leading", spacing: 0 }, Icon("ticket", { font: f === "small" ? 34 : 48, style: "duotone", color: ink, fill: accent, label: "Cinema" }), Spacer(),
      t("Cinema log", f === "small" ? 17 : 20, "semibold"), second("One moment", 15, { padding: { top: 4 } }));
    const F = facts(ctx), items = s.recent || [], count = String(F.count);
    const big = (font, o = {}) => t(count, font, "bold", { contentTransition: "numericText", accentable: true, ...o });

    if (f === "small") {
      const flip = (to, color = ink, o = {}) => Button({ action: "flip" }, Icon(to ? "list" : "x", { font: 17, color, label: to ? "Latest screenings" : "Back to the count", width: 32, height: 32, ...o }));
      if (s.smallList) return latest(items.map(it => page(it, H - 68, ctx)), { ...root, padding: { horizontal: 4, bottom: 4 } }, "Latest", flip(false, ink, { frameAlign: "trailing" }));
      if (DESIGN === "ticket") return VStack({ ...root, align: "leading", spacing: 0 },
        ticket(W - 32, 84, { margin: { leading: -4, trailing: -4, top: -4 } }, ZStack({ align: "topTrailing", ...FULL, padding: { trailing: 4 } }, HStack({ spacing: 0, padding: { leading: 16, trailing: 36 }, ...FULL },
          VStack({ align: "leading", spacing: 2, ...LEFT }, print("Screenings", 13, "regular"), print(count, 34, "bold", { accentable: true })), tear(60)), flip(true, PAPER))),
        Spacer(), second(F.versus, 15));
      // The flip button keeps 1 place in both views: the top right corner.
      const head = VStack({ align: "leading", spacing: 2 }, second("Screenings", 15), big(34)), at = { ...root, align: "topTrailing", padding: { horizontal: 4, bottom: 4 } }, body = { align: "leading", spacing: 0, padding: { top: 4 }, ...FULL };
      if (DESIGN === "days") return ZStack(at, VStack(body, head, Spacer(), dayDots(F, s, 16, { maxWidth: "infinity" })), flip(true, ink, { frameAlign: "trailing" }));
      return ZStack(at, VStack(body, head, runChart(F, 34, { padding: { top: 6 } }), second(F.versus, 13, { padding: { top: 4 } })), flip(true, ink, { frameAlign: "trailing" }));
    }

    if (f === "medium") {
      const side = DESIGN === "ticket"
        ? VStack({ align: "leading", spacing: 0, width: 104 }, ticket(108, 82, { margin: { leading: -4, top: -4 } }, VStack({ align: "leading", spacing: 2, padding: { leading: 14 }, ...LEFT }, print("Screenings", 13, "regular"), print(count, 34, "bold", { accentable: true }))),
          second(F.versus, 13, { padding: { top: 10 } }), Spacer({ minLength: 0 }))
        : DESIGN === "days"
        ? VStack({ align: "leading", spacing: 0, width: 104, padding: { top: 4 } }, second("Screenings", 13), big(34), second(F.versus, 13), Spacer({ minLength: 6 }), dayDots(F, s, 18, { width: 104 }))
        : VStack({ align: "leading", spacing: 0, width: 104, padding: { top: 4 } }, second("Screenings", 15), big(34), runChart(F, 28, { padding: { top: 6 } }), second(F.versus, 13, { padding: { top: 4 } }), Spacer({ minLength: 0 }));
      return HStack({ ...root, align: "top", spacing: 12, padding: { horizontal: 4, bottom: 4 } }, side, latest(items.map(it => card(it, H - 68, ctx))));
    }

    // large and extraLarge: the count on top, then (extraLarge) a block of a new kind, then the latest screenings.
    const xl = f === "extraLarge", label = F.y + " screenings";
    let top, topH, extra = null, extraH = 0;
    if (DESIGN === "ticket") {
      // The stub: the count on the ticket, the gap to last year on its tear-off end.
      const gap = F.diff == null ? [String(F.days), "days out"] : F.diff === 0 ? ["Level", "with " + (F.y - 1)] : [(F.diff > 0 ? "+" : "−") + Math.abs(F.diff), "vs. " + (F.y - 1)];
      topH = 78;
      top = ticket(W - 32, 82, { margin: { leading: -4, trailing: -4, top: -4 } }, HStack({ spacing: 16, padding: { horizontal: 18 }, maxWidth: "infinity" },
        VStack({ align: "leading", spacing: 2 }, print(label, 15, "regular"), print(count, 34, "bold", { accentable: true, contentTransition: "numericText" })), Spacer(), tear(58),
        VStack({ align: "trailing", spacing: 2 }, print(gap[0], 20, "bold"), print(gap[1], 15, "regular"))));
    } else if (DESIGN === "days") {
      topH = 81;
      top = HStack({ align: "top", spacing: 16, height: 81 }, VStack({ align: "leading", spacing: 2 }, second(label, 15), big(34), second(F.versus, 15)), dayDots(F, s, 12, { maxWidth: "infinity", height: 81, frameAlign: "trailing" }));
    } else {
      topH = 81;
      top = HStack({ align: "top", spacing: 16, height: 81 }, VStack({ align: "leading", spacing: 2 }, second(label, 15), big(34), second(F.versus, 15)), runChart(F, 81));
    }
    if (xl) {
      extraH = 64;
      extra = DESIGN === "days"
        ? VStack({ align: "leading", spacing: 6 }, second("Running total vs. " + (F.y - 1), 15), runChart(F, 40))
        : VStack({ align: "leading", spacing: 6 }, second(F.days + " of " + (F.end + 1) + " days at the cinema", 15), dayDots(F, s, 0, { maxWidth: "infinity", height: 40 }));
    }
    const h = fill(H - 40 - topH - 16 - (xl ? extraH + 16 : 0) - 32);
    return VStack({ ...root, align: "leading", spacing: 16 }, top, extra, latest(items.map(it => row(it, h, ctx))));
  },
};
