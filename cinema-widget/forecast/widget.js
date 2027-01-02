// Cinema log: the year's screenings so far, the site's year-end forecast, and the latest screenings, from jimsfilms.nyc.
const SITE = "https://jimsfilms.nyc/", TOP = SITE, NY = "America/New_York";   // a tap opens the dashboard at its top
const SHORT = { METRO: "Metrograph", MOMA: "MoMA", FLC: "Lincoln Ctr", AMC68: "AMC Lincoln", IFC: "IFC Center", AMC42: "AMC Empire", PARIS: "The Paris", FORUM: "Film Forum", BAM: "BAM", MOMI: "MoMI",
  QUAD: "Quad Cinema", JAPSO: "Japan Soc.", ROXY: "Roxy Cinema", ANTHO: "Anthology", SVA: "SVA Theatre", CVILL: "Cinema Vlg", AMC31: "Kips Bay", REG13: "Regal Union", ANGEL: "Angelika",
  NITEP: "Nitehawk PP", NITEW: "Nitehawk WB", MET: "The Met", AMC34: "AMC 34th St", VEAST: "Village E.", LOOK: "Look W57", AMC84: "AMC 84th St", AMC11: "AMC Village", WHITBY: "Whitby",
  BEACON: "Beacon", ALAMOM: "Alamo", SYMPH: "Symphony", LENFE: "Lenfest", TC: "TC Columbia", LAND: "Landmark 57", SKIR: "Skirball", OTHER: "Elsewhere" };
// The site's rating scale, 1 deep red to 10 deep navy, each with an ink that reads on it.
const BADGE = [null, ["#AF1812", "#FFFFFF"], ["#D22D27", "#FFFFFF"], ["#CB4139", "#FFFFFF"], ["#EF7A70", "#3A0906"], ["#F4A99A", "#8A130F"],
  ["#A8C3DC", "#1F2E7A"], ["#7A9FCB", "#0F1A4A"], ["#4E70AF", "#FFFFFF"], ["#35519F", "#FFFFFF"], ["#1F2E7A", "#FFFFFF"]];
const STEP = [0, 0.45, 0.75, 1];   // a day with 0, 1, 2, 3+ screenings
// The years that the site keeps out of its forecast (index.html: CUM_EXCLUDED_YEARS = ['2020', '2021', ...Object.keys(PARTIAL_YEARS)]):
// the covid-distorted 2020 and 2021, and 2016, a partial year, as the log begins on Aug 2, 2016.
const EXCLUDED = [2016, 2020, 2021];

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

// Words and numbers in the site's headline face, Dashboard Sans Headline. A widget can use only the iPhone's fonts, so each
// character is its outline from fonts/sans-headline.woff2, drawn as 1 shape, and set by the font's own advances and kerning
// pairs, as a browser applies them. bold: weight 700, as the site's big stat numbers, digits only. regular: weight 400, the
// characters of the forecast line in all its states. Font units, y up from the baseline. g: { character: [advance, outline] }.
const FACE = { bold: {"name":"bold","upm":1000,"top":713,"bottom":-12,"g":{"0":[406,"M21 169L21 531Q21 615 70 664Q119 712 203 712Q287 712 336 664Q385 615 385 531L385 169Q385 84 336 36Q287 -12 203 -12Q150 -12 108 10Q67 31 44 72Q21 113 21 169ZM240 162L240 538Q240 562 230 574Q221 586 203 586Q166 586 166 538L166 162Q166 138 176 126Q185 113 203 113Q221 113 230 126Q240 138 240 162Z"],"1":[265,"M94 510L6 510L6 610Q70 612 98 636Q126 659 131 700L238 700L238 0L94 0Z"],"2":[378,"M129 309Q175 367 196 404Q218 442 218 481L218 541Q218 589 181 589Q163 589 152 577Q142 565 142 542L142 425L13 445L13 543Q13 623 60 668Q107 712 192 712Q275 712 320 668Q365 625 365 538L365 502Q365 450 346 403Q327 356 301 318Q275 281 236 234Q209 198 193 172Q177 147 172 122L360 122L360 0L20 0L20 88Q20 126 35 164Q50 201 72 232Q93 263 129 309Z"],"3":[390,"M15 151L15 251L149 251L149 161Q149 137 159 125Q169 113 187 113Q206 113 216 124Q227 136 227 159L227 266Q227 290 216 305Q204 320 177 320L150 320L150 425L177 425Q204 425 214 438Q225 452 225 476L225 542Q225 565 216 577Q207 589 188 589Q170 589 160 576Q149 563 149 540L149 479L15 479L15 546Q15 626 64 670Q112 713 195 713Q278 713 324 669Q370 625 370 543L370 502Q370 447 344 407Q317 367 249 355L249 385Q300 380 327 356Q354 333 364 300Q373 267 373 222L373 165Q373 109 350 70Q327 30 286 9Q244 -12 189 -12Q109 -12 62 31Q15 74 15 151Z"],"4":[372,"M180 548L199 552L98 239L369 239L369 130L7 130L7 230L159 700L323 700L323 0L180 0Z"],"5":[389,"M17 147L17 231L150 241L150 161Q150 137 160 125Q170 113 189 113Q208 113 218 124Q228 135 228 158L228 321Q228 344 218 356Q209 367 189 367Q174 367 163 356Q152 345 152 321L152 304L24 319L35 700L353 700L353 576L155 576L151 441Q183 481 246 481Q308 481 341 442Q374 402 374 335L374 160Q374 79 326 34Q277 -12 193 -12Q111 -12 64 30Q17 72 17 147Z"],"6":[404,"M21 164L21 526Q21 614 72 663Q122 712 208 712Q291 712 334 670Q378 628 378 553L378 524L243 503L243 538Q243 562 234 574Q224 587 205 587Q166 587 166 538L166 424Q184 442 204 450Q225 459 252 459Q287 459 318 444Q348 428 367 395Q386 362 386 314L386 161Q386 80 336 34Q287 -12 201 -12Q120 -12 70 34Q21 81 21 164ZM241 159L241 296Q241 318 231 330Q221 342 203 342Q166 342 166 296L166 159Q166 136 176 124Q185 113 203 113Q221 113 231 124Q241 136 241 159Z"],"7":[352,"M178 502Q191 538 206 576L5 576L5 700L344 700L344 601Q336 582 326 555Q298 480 278 406Q258 331 244 242Q231 152 231 59L231 0L86 0L86 19Q86 113 97 192Q108 272 126 344Q145 415 178 502Z"],"8":[403,"M16 161L16 226Q16 279 36 316Q56 354 96 374Q59 393 41 426Q23 460 23 508L23 544Q23 595 45 633Q67 671 108 692Q148 713 202 713Q255 713 296 692Q336 671 358 633Q380 595 380 544L380 508Q380 460 362 426Q344 393 307 374Q347 354 367 316Q387 279 387 226L387 161Q387 108 364 68Q340 29 298 8Q256 -12 202 -12Q147 -12 105 8Q63 29 40 68Q16 108 16 161ZM240 156L240 268Q240 291 230 303Q220 315 202 315Q183 315 174 303Q164 291 164 268L164 156Q164 107 202 107Q220 107 230 120Q240 132 240 156ZM240 466L240 548Q240 570 230 582Q220 594 202 594Q183 594 174 582Q164 570 164 548L164 466Q164 444 174 432Q184 421 202 421Q220 421 230 433Q240 445 240 466Z"],"9":[404,"M27 148L27 177L161 197L161 161Q161 137 171 125Q181 113 199 113Q238 113 238 161L238 277Q204 242 154 242Q119 242 88 258Q57 273 38 306Q18 338 18 387L18 539Q18 620 68 666Q118 712 204 712Q285 712 334 666Q383 620 383 536L383 174Q383 86 334 37Q285 -12 199 -12Q117 -12 72 30Q27 73 27 148ZM238 405L238 542Q238 565 228 576Q219 588 201 588Q183 588 174 576Q164 565 164 542L164 405Q164 382 174 370Q183 359 201 359Q238 359 238 405Z"]},"kern":{"24":-3,"41":-12,"47":-12,"51":-4,"52":-2,"57":-2,"67":-2,"74":-39,"75":-2}},
  regular: {"name":"regular","upm":1000,"top":710,"bottom":-146,"g":{"0":[321,"M26 143L26 555Q26 631 64 670Q101 709 161 709Q220 709 258 670Q295 631 295 555L295 143Q295 67 258 28Q220 -11 161 -11Q122 -11 92 6Q61 23 44 58Q26 92 26 143ZM205 135L205 563Q205 595 193 610Q181 625 161 625Q116 625 116 563L116 135Q116 103 128 88Q140 73 161 73Q181 73 193 88Q205 103 205 135Z"],"1":[214,"M91 560L6 560L6 629Q65 629 88 646Q112 663 117 700L181 700L181 0L91 0Z"],"2":[296,"M109 292Q150 353 170 396Q190 440 190 489L190 566Q190 626 146 626Q126 626 114 611Q101 596 101 564L101 426L19 446L19 569Q19 638 56 674Q92 710 152 710Q213 710 246 673Q280 636 280 559L280 507Q280 455 266 410Q252 364 232 328Q211 293 179 245Q142 190 124 156Q107 122 105 84L273 84L273 0L20 0L20 65Q20 107 32 146Q44 184 62 216Q80 247 109 292Z"],"3":[308,"M21 131L21 251L103 251L103 136Q103 103 114 88Q126 74 148 74Q169 74 182 88Q195 101 195 132L195 277Q195 309 180 330Q166 350 131 350L111 350L111 422L131 422Q166 422 179 440Q192 458 192 489L192 567Q192 599 181 612Q170 626 149 626Q129 626 116 611Q103 596 103 564L103 476L21 476L21 569Q21 639 56 674Q92 710 153 710Q214 710 248 673Q282 636 282 559L282 507Q282 453 258 418Q234 384 172 378L172 398Q221 393 246 370Q270 346 278 311Q285 276 285 223L285 145Q285 93 268 58Q251 24 220 7Q190 -10 149 -10Q90 -10 56 26Q21 61 21 131Z"],"4":[287,"M159 528L160 528L77 228L287 228L287 150L7 150L7 224L143 700L247 700L247 0L159 0Z"],"5":[307,"M21 124L21 211L103 231L103 135Q103 102 115 88Q127 74 149 74Q170 74 182 86Q195 99 195 130L195 346Q195 378 183 390Q171 403 149 403Q131 403 118 389Q104 375 104 343L104 316L26 337L33 700L267 700L267 616L110 616L108 450Q136 487 183 487Q242 487 264 449Q285 411 285 357L285 135Q285 64 249 27Q213 -10 151 -10Q91 -10 56 24Q21 57 21 124Z"],"6":[320,"M26 144L26 556Q26 632 64 671Q101 710 161 710Q221 710 254 674Q287 639 287 569L287 533L205 513L205 564Q205 596 193 611Q181 626 161 626Q116 626 116 564L116 424Q132 441 150 449Q168 457 189 457Q220 457 245 442Q270 427 284 398Q298 368 298 327L298 131Q298 62 260 26Q222 -10 159 -10Q100 -10 63 29Q26 68 26 144ZM206 131L206 315Q206 346 194 359Q182 372 161 372Q116 372 116 315L116 131Q116 100 128 87Q140 74 161 74Q182 74 194 87Q206 100 206 131Z"],"7":[268,"M146 534Q157 572 173 616L6 616L6 700L259 700L259 641Q252 625 243 594Q222 529 206 446Q189 364 180 267Q170 170 170 69L170 0L79 0L79 19Q79 117 86 201Q92 285 106 367Q121 449 146 534Z"],"8":[315,"M23 143L23 248Q23 304 38 338Q53 371 86 389Q55 404 41 432Q27 461 27 509L27 566Q27 613 44 645Q61 677 90 694Q120 710 158 710Q196 710 225 694Q254 677 271 645Q288 613 288 566L288 509Q288 461 274 432Q260 404 229 389Q262 371 277 338Q292 304 292 248L292 143Q292 92 274 58Q257 23 226 6Q196 -11 158 -11Q119 -11 88 6Q58 23 40 58Q23 92 23 143ZM202 135L202 284Q202 313 190 328Q178 342 158 342Q137 342 125 328Q113 313 113 284L113 135Q113 73 158 73Q178 73 190 88Q202 103 202 135ZM202 473L202 569Q202 598 190 612Q178 626 158 626Q137 626 125 612Q113 598 113 569L113 473Q113 446 126 432Q138 419 158 419Q178 419 190 432Q202 446 202 473Z"],"9":[320,"M33 131L33 167L115 187L115 136Q115 104 127 89Q139 74 159 74Q204 74 204 136L204 276Q174 243 131 243Q100 243 75 258Q50 273 36 302Q22 332 22 373L22 569Q22 638 60 674Q98 710 161 710Q220 710 257 671Q294 632 294 556L294 144Q294 68 256 29Q219 -10 159 -10Q99 -10 66 26Q33 61 33 131ZM204 385L204 569Q204 600 192 613Q180 626 159 626Q138 626 126 613Q114 600 114 569L114 385Q114 354 126 341Q138 328 159 328Q204 328 204 385Z"]," ":[106,""],".":[126,"M21 106L105 106L105 -1L21 -1Z"],"a":[302,"M16 93L16 187Q16 230 30 256Q43 281 82 304L148 341Q167 351 176 367Q184 383 184 406L184 422Q184 473 143 473Q124 473 113 460Q102 448 102 422L102 367L19 382L19 419Q19 486 54 518Q88 550 147 550Q203 550 236 518Q270 486 270 419L270 96Q270 85 274 80Q279 75 291 75L302 75L302 0L247 0Q220 0 206 14Q193 29 193 55Q179 28 158 10Q136 -7 106 -7Q61 -7 38 21Q16 49 16 93ZM184 123L184 284L134 248Q114 234 108 220Q103 207 103 177L103 121Q103 95 112 84Q121 74 140 74Q159 74 172 85Q184 96 184 123Z"],"c":[291,"M22 124L22 417Q22 462 40 492Q57 521 86 536Q116 550 152 550Q210 550 241 518Q272 487 272 419L272 336L190 336L190 422Q190 448 180 460Q169 473 150 473Q131 473 120 460Q108 448 108 422L108 118Q108 92 120 80Q131 67 150 67Q170 67 182 80Q193 92 193 118L193 215L275 193L275 121Q275 77 258 48Q242 18 214 4Q185 -10 149 -10Q113 -10 84 4Q55 19 38 49Q22 79 22 124Z"],"e":[295,"M22 125L22 417Q22 462 40 492Q57 521 86 536Q116 550 152 550Q209 550 242 518Q274 486 274 419L274 258L79 258L79 329L192 329L192 422Q192 448 181 460Q170 473 151 473Q132 473 120 460Q108 448 108 422L108 119Q108 93 120 80Q131 68 150 68Q170 68 182 80Q193 93 193 119L193 215L275 193L275 121Q275 55 240 23Q205 -9 149 -9Q113 -9 84 6Q55 20 38 50Q22 80 22 125Z"],"f":[220,"M166 700L215 700L215 623L193 623Q172 623 162 614Q152 605 152 583L152 0L66 0L66 606Q66 653 96 676Q126 700 166 700ZM3 540L217 540L217 468L3 468Z"],"g":[306,"M21 -42L21 -11L101 -11L101 -32Q101 -50 111 -62Q121 -74 146 -74Q169 -74 180 -62Q192 -50 192 -26L192 85Q175 59 155 45Q135 31 106 31Q62 31 42 60Q23 88 23 134L23 447Q23 493 42 522Q62 550 106 550Q134 550 154 537Q173 524 190 499L190 540L276 540L276 -36Q276 -63 263 -88Q250 -113 220 -130Q191 -146 144 -146Q76 -146 48 -115Q21 -84 21 -42ZM190 177L190 406Q190 440 178 454Q165 467 147 467Q128 467 118 455Q109 443 109 417L109 164Q109 138 118 126Q128 114 147 114Q165 114 178 128Q190 143 190 177Z"],"i":[147,"M30 540L117 540L117 0L30 0ZM30 700L117 700L117 590L30 590Z"],"n":[312,"M30 540L114 540L114 496Q132 522 152 536Q172 550 201 550Q245 550 264 522Q284 493 284 447L284 0L198 0L198 417Q198 467 160 467Q142 467 130 452Q117 438 117 404L117 0L30 0Z"],"o":[298,"M22 124L22 417Q22 462 38 492Q55 521 84 536Q113 550 149 550Q185 550 214 536Q243 521 260 492Q276 462 276 417L276 124Q276 79 260 49Q243 19 214 4Q185 -10 149 -10Q113 -10 84 4Q55 19 38 49Q22 79 22 124ZM190 118L190 422Q190 448 179 460Q168 473 149 473Q130 473 119 460Q108 448 108 422L108 118Q108 92 120 80Q131 67 149 67Q167 67 178 80Q190 92 190 118Z"],"p":[307,"M30 540L114 540L114 496Q132 522 152 536Q172 550 201 550Q245 550 264 522Q284 493 284 447L284 94Q284 48 264 20Q245 -9 201 -9Q173 -9 154 4Q134 17 117 42L117 -136L30 -136ZM198 114L198 427Q198 453 188 465Q179 477 160 477Q142 477 130 462Q117 448 117 414L117 127Q117 93 130 78Q142 64 160 64Q179 64 188 76Q198 88 198 114Z"],"r":[232,"M30 540L112 540L112 467Q129 507 158 526Q187 545 226 545L226 453Q197 457 172 449Q148 441 132 414Q117 387 117 336L117 0L30 0Z"],"s":[287,"M17 110L17 174L100 196L100 116Q100 91 112 78Q125 66 145 66Q163 66 176 78Q188 89 188 113L188 126Q188 156 178 176Q169 197 143 218L81 268Q50 292 34 321Q17 350 17 391L17 421Q17 484 54 517Q90 550 147 550Q203 550 235 519Q267 488 267 430L267 391L188 369L188 426Q188 450 176 462Q165 474 147 474Q127 474 116 462Q104 451 104 426L104 405Q104 384 112 368Q121 353 144 335L197 291Q224 267 239 250Q254 233 264 207Q273 181 273 142L273 119Q273 56 238 23Q202 -10 143 -10Q85 -10 51 22Q17 54 17 110Z"],"±":[420,"M164 330L34 330L34 420L164 420L164 594L257 594L257 420L387 420L387 330L257 330L257 157L164 157ZM34 90L387 90L387 0L34 0Z"]},"kern":{"24":-7,"41":-8,"47":-8,"51":-8,"67":-4,"74":-30,"af":-6,"cf":-5,"ef":-6,"fa":-6,"fc":-6,"fe":-6,"ff":6,"fg":-5,"fo":-6,"fs":-5,"nf":-3,"of":-6,"pf":-5,"ra":-10,"rc":-9,"re":-9,"rf":3,"rg":-8,"ro":-9,"rs":-7,"sf":-7}} };
// Each outline as Path steps, made once: x a share of the advance, y a share of the face's height from its top.
const STEPS = new Map();
const stepsOf = (F, ch) => {
  const key = F.name + ch;
  if (!STEPS.has(key)) { const [adv, d] = F.g[ch], H = F.top - F.bottom;
    STEPS.set(key, [...d.matchAll(/([MLQCZ])([^MLQCZ]*)/g)].map(([, c, nums]) => [c, ...(nums.trim() ? nums.trim().split(/\s+/).map((u, k) => (k % 2 ? (F.top - u) / H : u / adv)) : [])])); }
  return STEPS.get(key);
};
// A line of runs in the headline face on 1 baseline. runs: [{ text, em: the font size in points, face, color, gap: points before it }].
// box: the height above and below the baseline. Pieces of 1 line set apart (at its 2 ends) share 1 box, so that their baselines meet.
const runsBox = runs => { const asc = Math.max(...runs.map(r => r.face.top * r.em / r.face.upm)), desc = Math.max(...runs.map(r => -r.face.bottom * r.em / r.face.upm)); return { asc, h: asc + desc }; };
const setRuns = (runs, o = {}, box = runsBox(runs)) => {
  const { asc, h } = box, kids = [];
  let x = 0;
  for (const r of runs) {
    const F = r.face, s = r.em / F.upm, H = (F.top - F.bottom) * s;
    let prev = null;
    x += r.gap || 0;
    for (const ch of String(r.text)) {
      const g = F.g[ch];
      if (!g) continue;
      if (prev) x += (F.kern[prev + ch] || 0) * s;
      if (g[1]) kids.push(Path({ d: stepsOf(F, ch), fill: r.color, width: g[0] * s, height: H, offset: { x, y: asc - F.top * s } }));
      x += g[0] * s;
      prev = ch;
    }
  }
  return ZStack({ align: "topLeading", width: x, height: h, frameAlign: "topLeading", ...o }, kids);
};
// A number alone in the bold face.
const numeral = (n, em, color, o = {}) => setRuns([{ text: n, em, face: FACE.bold, color }], { accentable: true, ...o });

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
// As index.html: today's index if a film is logged today, else yesterday's, held within the year. So Dec 31 with no film is Dec 30.
const endIndex = (days, year, now) => { const n = days.length, today = dayOf(now, NY) - dayAt(year, 1, 1), logged = today >= 0 && today < n && days[today] > 0; return Math.max(0, Math.min(n - 1, logged ? today : today - 1)); };

// The site's forecast, as index.html has it (forecastYear): for each day to Dec 31, each past year gives a pace estimate (this
// year's count scaled by how that year grew from the same date) and a remainder estimate (this year's count plus what that
// year added); their means blend by inverse prediction variance, and the margin is a 70% Student-t prediction interval.
// Same-date keys fold Feb 29 into Feb 28. A past year is kept as its running count by key: at each key, the count of its
// films on or before that key, which is the count the site's pointer walk reaches there.
const point = ds => (ds.slice(5, 10) === "02-29" ? "02-28" : ds.slice(5, 10));
const SLOT = new Map(Array.from({ length: 365 }, (_, i) => [iso(dayAt(2001, 1, 1) + i).slice(5), i]));   // "01-01" to "12-31", a year with no Feb 29
const runningOf = films => { const a = new Array(365).fill(0);
  for (const f of films) { const i = f && typeof f.date === "string" ? SLOT.get(point(f.date)) : undefined; if (i !== undefined) a[i]++; }
  for (let i = 1; i < 365; i++) a[i] += a[i - 1];
  return a; };
const T70 = { 1: 1.963, 2: 1.386, 3: 1.250, 4: 1.190, 5: 1.156, 6: 1.134, 7: 1.119, 8: 1.108, 9: 1.100, 10: 1.093 };
const forecast = (now, year, cut, past) => {
  const at = SLOT.get(point(iso(cut))), ys = past.map(c => ({ c, at: c[at] })).filter(y => y.at);
  if (!now || !ys.length) return null;
  const n = ys.length, tCrit = T70[n - 1] || 1.036 + 0.57 / (n - 1), mean = v => v.reduce((s, x) => s + x, 0) / v.length;
  const predVar = v => { const m = mean(v); return (v.reduce((s, x) => s + (x - m) ** 2, 0) / (v.length - 1)) * (1 + 1 / v.length); };
  let est = now, half = 0;
  for (let day = cut + 1; day <= dayAt(year, 12, 31); day++) {
    const k = SLOT.get(point(iso(day))), counts = ys.map(y => y.c[k]);
    const pace = counts.map((c, j) => now * c / ys[j].at), rest = counts.map((c, j) => now + c - ys[j].at);
    let e = mean(pace); half = 0;
    if (n > 1) { const pv = predVar(pace), rm = mean(rest), rv = predVar(rest);
      if (pv > 0 && rv > 0) { const w = (1 / pv) / (1 / pv + 1 / rv); e = mean(pace) * w + rm * (1 - w); half = tCrit * Math.sqrt(predVar(pace.map((v, j) => w * v + (1 - w) * rest[j]))); }
      else if (rv === 0 && pv > 0) e = rm; }
    est = Math.max(est, e);   // a count never falls
  }
  return { n: Math.round(est), margin: half };   // the year-end count as the site rounds it, and the last day's margin
};
// The margin as the site prints it (formatForecastMargin): whole when it rounds to 1 or more, else to the first place that shows a digit.
const sayMargin = m => { let places = 0; while (places < 6 && +m.toFixed(places) === 0) places++; return +m.toFixed(places) === 0 ? "0" : m.toFixed(places); };
// New York's midnight at the start of a day: the site's end data day can move then, with no new data.
const nyMidnight = day => { const p = partsOf(day); for (const h of [5, 4]) { const t = Date.UTC(p.year, p.month - 1, p.n, h); if (dayOf(t, NY) === day && dayOf(t - 3600000, NY) === day - 1) return t; } return Date.UTC(p.year, p.month - 1, p.n, 5); };

// The rows: the rating in the site's colors, then the title and the date and venue. Each opens the dashboard at its top.
const badge = (r, size, font) => r ? Text(String(r), { font, weight: "bold", color: BADGE[r][1], background: BADGE[r][0], width: size, height: size, cornerRadius: size < 20 ? 4 : 6, textAlign: "center", label: "Rated " + r })
  : Text("–", { font, weight: "bold", color: ink, background: FAINT, width: size, height: size, cornerRadius: size < 20 ? 4 : 6, textAlign: "center", label: "Not rated" });
const fits = (s, font, w) => s.length * font * 0.62 <= w;
// medium: a title that fits 1 line has its date and venue under it; a longer one takes both lines.
const card = (it, h, w, ctx) => { const full = shortDay(it.d, ctx) + " · " + place(it.v), meta = fits(full, 13, w) ? full : place(it.v), one = fits(it.t, 13, w);
  return Link(TOP, HStack({ spacing: 10, height: h, maxWidth: "infinity" }, badge(it.r, 24, 13),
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
const paragraph = (items, width, most, font, bs, lineH, gap) => VStack({ align: "leading", spacing: gap, maxWidth: "infinity", frameAlign: "topLeading", label: "Latest screenings" },
  flow(items, width, most, font, bs).map(line => HStack({ spacing: 0, height: lineH, maxWidth: "infinity", frameAlign: "leading" },
    line.map(p => (p.s == null ? HStack({ padding: { leading: p.lead } }, badge(p.r, bs, 13)) : t(p.s, font, "medium", { padding: { leading: p.lead } }))))));
// small: 1 screening a page. large: a line of the log, as the site's table.
const page = (it, h, ctx) => Link(TOP,VStack({ align: "leading", spacing: 4, height: h, maxWidth: "infinity" }, t(it.t, 13, "semibold", { lineLimit: 3, ...LEFT }), Spacer({ minLength: 0 }),
  HStack({ spacing: 8 }, badge(it.r, 28, 15), VStack({ align: "leading", spacing: 0 }, second(shortDay(it.d, ctx), 13), second(place(it.v), 13)))));
const row = (it, h, ctx) => Link(TOP,HStack({ spacing: 12, height: h, maxWidth: "infinity" }, badge(it.r, 28, 15), t(it.t, 13, "semibold", { lineLimit: 2, ...LEFT }),
  VStack({ align: "trailing", spacing: 0, width: 88 }, second(shortDay(it.d, ctx), 13), second(place(it.v), 13))));
const latest = (rows, o = {}, corner = Button({ action: "refresh" }, Icon("arrow-clockwise", { label: "Refresh", font: 17, color: gray, width: 32, height: 32, frameAlign: "trailing" }))) =>
  ZStack({ align: "topTrailing", ...o }, List({ id: "latest", spacing: 0 }, Header({ height: 32, padding: { trailing: 32 } }, t("Latest", 17, "semibold", { minScale: 0.7, ...LEFT })), rows), corner);

// The year in days, as the site's calendar. A day to come is empty.
const yearDots = (days, year, end, o = {}) => { const jan1 = dayAt(year, 1, 1), first = jan1 - partsOf(jan1).weekday, last = dayAt(year, 12, 31) + 6 - partsOf(dayAt(year, 12, 31)).weekday, data = [];
  for (let d = first; d <= last; d++) { const i = d - jan1; data.push(i < 0 || i >= days.length ? null : i > end ? 0 : STEP[Math.min(days[i], 3)]); }
  return Dots({ data, rows: 7, gap: 0.3, shape: "rounded", color: red, today: jan1 + end - first, ...o }); };

widget = {
  layout: 2,
  initialState: { year: null, days: null, recent: [], past: null },
  refreshMinutes: 60,
  // The site's end data day moves at midnight in New York, also with no new data: draw the widget anew then.
  timeline(ctx) { const today = dayOf(ctx.now, NY); return [1, 2].map(k => ({ at: nyMidnight(today + k) + 1000, state: {} })); },
  async load(ctx) {
    const get = async path => { const r = await fetch(SITE + path); if (!r.ok) throw new Error("jimsfilms.nyc answered " + r.status); return r.json(); };
    const m = await get("data/manifest.json"), year = +(m && m.defaultYear), file = m && m.years && m.years[year];
    if (!year || !file) throw new Error("No year in the manifest");
    const cur = await get(file);
    if (!cur || !Array.isArray(cur.films)) throw new Error("No films in the log");
    // Each film with a date counts, as the site counts its films; the rows take those with a title.
    const dated = cur.films.filter(f => f && typeof f.date === "string"), films = dated.filter(f => f.title).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    const jan1 = dayAt(year, 1, 1), days = new Array(dayAt(year + 1, 1, 1) - jan1).fill(0);
    for (const f of dated) { const i = dayOf(f.date) - jan1; if (i >= 0 && i < days.length) days[i]++; }
    // Past years, as the site picks them (loadForecastPastYears): each archive year before this one but the excluded ones, in
    // order, and a file that fails drops out. Kept in storage as running counts, as they never change, unless one failed.
    const archive = Object.keys(m.years).map(Number).filter(y => y < year && !EXCLUDED.includes(y)).sort(), key = year + ":" + archive.join(",");
    let past = storage.get("pastRunning", null);
    if (!past || past.key !== key) {
      const lists = await Promise.all(archive.map(y => get(m.years[y]).then(d => (d && Array.isArray(d.films) ? runningOf(d.films) : null)).catch(() => null)));
      past = { key, years: lists.filter(Boolean) };
      if (past.years.length === archive.length) storage.set("pastRunning", past);
      storage.remove("pastPoints");   // the store of an earlier version
    }
    ctx.state.year = year;
    ctx.state.days = days;
    ctx.state.past = past.years;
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
    const noun = count === 1 ? "screening" : "screenings", big = (o = {}) => numeral(count, 44, red, { label: count + " " + noun, ...o });   // the headline figure in the site's red; 44 pt: digits about 31 pt tall
    // The forecast, worked out at each drawing for this moment's end data day, as the site works it out at each visit. As the
    // site shows it: from the end data day Mar 1 to Dec 30, with past years to go by (cumForecastSeasonOpen).
    const cut = dayAt(s.year, 1, 1) + end, open = cut >= dayAt(s.year, 3, 1) && cut < dayAt(s.year, 12, 31);
    const fc = open && Array.isArray(s.past) ? forecast(count, s.year, cut, s.past) : null, margin = fc && sayMargin(fc.margin);
    const fcLabel = over ? "Final count" : "On pace for";
    const fcValue = (font, small = 13) => over ? t("Year done", font, "semibold")
      : !fc ? HStack({ spacing: 6, align: "baseline" }, t("–", font, "bold"), second("from Mar 1", small))
      : HStack({ spacing: 4, align: "baseline", label: "On pace for " + fc.n + ", plus or minus " + margin }, t(fc.n, font, "bold", { contentTransition: "numericText" }), second("±" + margin, small));

    if (f === "small") {
      const flip = to => Button({ action: "flip" }, Icon(to ? "list" : "x", { font: 17, color: ink, label: to ? "Latest screenings" : "Back to the count", width: 32, height: 32, frameAlign: "trailing" }));
      if (s.smallList) return latest(items.map(it => page(it, H - 68, ctx)), { ...root, padding: { horizontal: 4, bottom: 4 } }, flip(false));
      return ZStack({ ...root, align: "topTrailing", padding: { horizontal: 4, bottom: 4 } }, VStack({ align: "leading", spacing: 0, padding: { top: 4 }, ...FULL },
        second("Screenings", 15), big(), Spacer(), second(fcLabel, 13), fcValue(20)), flip(true));
    }
    if (f === "medium") {
      // 1 line: the count, then where the site's forecast has the year end. Under it, as many screenings as the lines hold.
      // All of it in the headline face, on 1 baseline: the count at the left in red at weight 700, the subtitle at the right
      // in gray at weight 400.
      // With a forecast, where the year ends, as the site prints it. Without one (before Mar 1, and once the year is over), the word alone.
      const rest = fc ? "on pace for " + fc.n + "±" + margin : noun;
      const lead = { text: count, em: 44, face: FACE.bold, color: red }, sub = { text: rest, em: 28, face: FACE.regular, color: gray }, box = runsBox([lead, sub]), HEAD = Math.ceil(box.h);
      const head = HStack({ spacing: 0, align: "top", height: HEAD, maxWidth: "infinity" }, setRuns([lead], { accentable: true, label: fc ? count + " " + noun : String(count) }, box), Spacer({ minLength: 8 }),
        setRuns([sub], { label: fc ? rest.replace("±", ", plus or minus ") : noun }, box));
      const { font, badge: bs, lineH, gap } = PARA, most = Math.min(PARA.lines, Math.max(1, Math.floor((H - 40 - HEAD - 8 + gap) / (lineH + gap))));
      // All of the widget is 1 link: a tap anywhere opens the dashboard at its top.
      return VStack({ ...root, align: "leading", spacing: 0, frameAlign: "topLeading" }, Link(TOP, VStack({ align: "leading", spacing: 8, maxWidth: "infinity", frameAlign: "topLeading" },
        head, paragraph(items, W - 40, most, font, bs, lineH, gap))));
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
