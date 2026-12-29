// @ts-check
// Lernkern der DTW-Lernapp: reine Logik ohne Oberfläche (Wiederholungsplan, Auswertung, Sicherung, Zahleneingabe).
// Läuft im Browser als window.KERN und in den Tests (node --test) als globalThis.KERN.

/**
 * Lernstand einer Frage. Ältere Einträge haben nur c, w, last, ts – stufe/faellig werden dann daraus abgeleitet.
 * @typedef {{ c: number, w?: number, last?: boolean, ts?: number, s?: number, f?: number }} Lernstand
 * c = richtig, w = falsch, last = letzte Antwort richtig, ts = Zeitpunkt, s = Stufe 0–6, f = fällig (Tagnummer)
 */
(function (root) {
  "use strict";
  /** Abstände in Tagen je Stufe 1–6 */
  const STUFEN = [1, 3, 7, 14, 30, 60];
  const zwei = (/** @type {number} */ n) => String(n).padStart(2, "0");
  /** Kalendertag nach Ortszeit (JJJJ-MM-TT) @param {Date|number} [d] */
  const tag = (d) => { const x = d == null ? new Date() : new Date(d); return `${x.getFullYear()}-${zwei(x.getMonth() + 1)}-${zwei(x.getDate())}`; };
  /** Fortlaufende Tagnummer aus JJJJ-MM-TT @param {string} s */
  const tagNr = (s) => Math.round(Date.parse(s + "T00:00:00Z") / 864e5);
  /** @param {number} n */
  const tagAus = (n) => new Date(n * 864e5).toISOString().slice(0, 10);

  /** Stufe und Fälligkeit, auch für alte Einträge ohne s/f @param {Lernstand|undefined} r */
  function stand(r) {
    if (!r) return null;
    if (Number.isFinite(r.s) && Number.isFinite(r.f)) return { s: /** @type {number} */ (r.s), f: /** @type {number} */ (r.f) };
    const t = r.ts ? tagNr(tag(r.ts)) : 0;
    if (!r.last) return { s: 0, f: t };
    const s = Math.max(1, Math.min(3, r.c || 1));
    return { s, f: t + STUFEN[s - 1] };
  }
  /**
   * Antwort verbuchen. Gibt einen neuen Eintrag zurück.
   * Richtig und fällig: eine Stufe höher. Richtig vor der Zeit: Stufe bleibt (Pauken am selben Tag zählt nicht als „sicher“).
   * Falsch: zurück auf Stufe 0, sofort wieder fällig. Geratenes (Richtig/Falsch, 50 %) hebt nie über Stufe 1.
   * @param {Lernstand|undefined} r @param {boolean} ok @param {{ heute: number, geraten?: boolean, ts?: number }} o
   * @returns {Lernstand}
   */
  function lerne(r, ok, o) {
    const alt = stand(r) || { s: 0, f: o.heute }, n = Object.assign({ c: 0, w: 0 }, r);
    if (ok) n.c++; else n.w = (n.w || 0) + 1;
    n.last = ok; n.ts = o.ts || Date.now();
    if (!ok) { n.s = 0; n.f = o.heute; }
    else if (alt.s < 1) { n.s = 1; n.f = o.heute + STUFEN[0]; }
    else if (o.heute >= alt.f) { n.s = o.geraten ? alt.s : Math.min(STUFEN.length, alt.s + 1); n.f = o.heute + STUFEN[n.s - 1]; }
    else { n.s = alt.s; n.f = alt.f; }
    return n;
  }
  /** @param {Lernstand|undefined} r @param {number} heute */
  const faellig = (r, heute) => { const x = stand(r); return !!x && x.f <= heute; };
  /** Dringendste zuerst: falsche, dann am längsten überfällige @param {Lernstand|undefined} r @param {number} heute */
  const dringend = (r, heute) => { const x = stand(r); return !x ? -1 : (x.s === 0 ? 1000 : 0) + (heute - x.f) - x.s; };

  /** Trefferquote über mehrere Lernstände; null, solange noch nichts beantwortet wurde @param {(Lernstand|undefined)[]} l */
  function quote(l) { let c = 0, n = 0; for (const r of l) if (r) { c += r.c || 0; n += (r.c || 0) + (r.w || 0); } return n ? Math.round((100 * c) / n) : null; }

  /** Auswertung je Bereich @param {{ ber: string, ok: boolean }[]} l @returns {Record<string, [number, number]>} */
  function jeBereich(l) {
    /** @type {Record<string, [number, number]>} */
    const o = {};
    for (const x of l) { const e = (o[x.ber] = o[x.ber] || [0, 0]); e[1]++; if (x.ok) e[0]++; } return o;
  }

  // ---------- Zahleneingabe ----------
  /** Liest „1.234,5“, „1234.5“, „1 234,5“, „-3“ … Gibt NaN zurück, wenn es keine Zahl ist. @param {string} t */
  function zahl(t) {
    let s = String(t == null ? "" : t).trim().replace(/[\s\u00a0\u202f]/g, "").replace(/−/g, "-");
    if (s.includes(",")) s = s.replace(/\./g, "").replace(",", "."); else if (/^-?\d{1,3}(\.\d{3})+$/.test(s) && (s.match(/\./g) || []).length > 1) s = s.replace(/\./g, "");
    return /^[-+]?(\d+\.?\d*|\.\d+)$/.test(s) ? parseFloat(s) : NaN;
  }
  /** Alle sinnvollen Lesarten einer Eingabe: „1.200“ kann 1200 oder 1,2 heißen @param {string} t @returns {number[]} */
  function lesarten(t) { const a = zahl(t); if (Number.isNaN(a)) return []; const s = String(t).replace(/[\s\u00a0\u202f]/g, "").replace(/−/g, "-"); return /^-?[1-9]\d{0,2}\.\d{3}$/.test(s) ? [parseFloat(s.replace(".", "")), a] : [a]; }
  /** Stimmt die Eingabe innerhalb der Toleranz (relativ)? @param {number} x @param {number} soll @param {number} [tol] */
  const stimmt = (x, soll, tol) => Number.isFinite(x) && Math.abs(x - soll) <= Math.abs(soll) * (tol == null ? 0.01 : tol) + 1e-9;

  // ---------- Sicherung ----------
  const objekt = (/** @type {any} */ x) => !!x && typeof x === "object" && !Array.isArray(x), num = (/** @type {any} */ x) => Number.isFinite(x) && x >= 0;
  /** Prüft eine eingelesene Sicherung (neues Format und alte Rohdatei) und lässt nur bekannte, gültige Felder durch. @param {string} text */
  function liesSicherung(text) {
    let j; try { j = JSON.parse(text); } catch (e) { return { fehler: "Die Datei ist kein gültiges JSON." }; }
    const d = objekt(j) && j.app === "dtw-lernapp" ? j.daten : j;
    if (!objekt(d) || !objekt(d.q) || !num(d.xp)) return { fehler: "Das ist keine Sicherung der DTW-Lernapp." };
    if (j.app === "dtw-lernapp" && j.format > 1) return { fehler: "Die Sicherung stammt aus einer neueren App-Version. Bitte erst die App aktualisieren." };
    /** @type {Record<string, any>} */ const n = { xp: Math.floor(d.xp), q: {} };
    for (const [k, r] of Object.entries(d.q)) if (!k.startsWith("__") && /^[\w.:-]{1,80}$/.test(k) && objekt(r) && num(r.c)) {
      /** @type {Lernstand} */ const e = { c: r.c, w: num(r.w) ? r.w : 0, last: !!r.last };
      if (num(r.ts)) e.ts = r.ts; if (Number.isInteger(r.s) && r.s >= 0 && r.s <= STUFEN.length && num(r.f)) { e.s = r.s; e.f = r.f; }
      n.q[k] = e;
    }
    const DAT = /^\d{4}-\d\d-\d\d$/;
    n.days = Array.isArray(d.days) ? d.days.filter((/** @type {any} */ x) => DAT.test(x)) : [];
    n.exams = Array.isArray(d.exams) ? d.exams.filter((/** @type {any} */ x) => objekt(x) && num(x.p) && x.p <= 100 && [0, 1, 2].includes(x.ap) && DAT.test(x.d)) : [];
    n.badges = Array.isArray(d.badges) ? d.badges.filter((/** @type {any} */ x) => typeof x === "string" && /^\w{1,20}$/.test(x)) : [];
    /** @type {Record<string, number[]>} */ const hist = (n.hist = {}); if (objekt(d.hist)) for (const [k, x] of Object.entries(/** @type {Record<string, any>} */ (d.hist))) if (DAT.test(k) && Array.isArray(x) && num(x[0]) && num(x[1])) hist[k] = [x[0], x[1]];
    n.best = { blitz: objekt(d.best) && num(d.best.blitz) ? d.best.blitz : 0 };
    if (typeof d.name === "string") n.name = d.name.slice(0, 20);
    if (typeof d.beruf === "string" && /^[A-Z]{0,2}$/.test(d.beruf)) n.beruf = d.beruf;
    if ([0, 1, 2].includes(d.focus)) n.focus = d.focus;
    if ([10, 20, 30, 50].includes(d.goal)) n.goal = d.goal;
    if (DAT.test(d.examDate)) n.examDate = d.examDate;
    if (["dark", "light", "auto"].includes(d.theme)) n.theme = d.theme;
    if (objekt(d.week) && typeof d.week.id === "string" && num(d.week.xp)) n.week = { id: d.week.id.slice(0, 10), xp: d.week.xp };
    if (objekt(d.day) && DAT.test(d.day.d) && num(d.day.n) && num(d.day.ok)) n.day = { d: d.day.d, n: d.day.n, ok: d.day.ok };
    if (Array.isArray(d.zettel)) n.zettel = d.zettel.filter((/** @type {any} */ z) => objekt(z) && /^\w{1,20}$/.test(z.id) && DAT.test(z.d) && objekt(z.doc)).slice(0, 30);
    return { daten: n, vom: objekt(j) && DAT.test(j.datum) ? j.datum : "", fragen: Object.keys(n.q).length };
  }
  /** Zwei Stände zusammenführen: je Frage zählt der jüngere Eintrag, sonst jeweils der bessere Wert. @param {any} a @param {any} b */
  function vereine(a, b) {
    /** @type {any} */ const n = Object.assign({}, a, { q: Object.assign({}, a.q) });
    for (const k in b.q) { const x = n.q[k], y = b.q[k]; if (!x || (y.ts || 0) > (x.ts || 0)) n.q[k] = y; }
    n.xp = Math.max(a.xp || 0, b.xp || 0); n.days = [...new Set([...(a.days || []), ...(b.days || [])])].sort(); n.badges = [...new Set([...(a.badges || []), ...(b.badges || [])])];
    const ex = (/** @type {any} */ x) => [x.d, x.ap, x.p].join("|"), alt = new Set((a.exams || []).map(ex));
    n.exams = [...(a.exams || []), ...(b.exams || []).filter((/** @type {any} */ x) => !alt.has(ex(x)))].sort((x, y) => (x.d < y.d ? -1 : x.d > y.d ? 1 : 0));
    n.best = { ...(a.best || {}), blitz: Math.max((a.best && a.best.blitz) || 0, (b.best && b.best.blitz) || 0) };
    n.hist = Object.assign({}, b.hist, a.hist); for (const k in b.hist || {}) if (a.hist && a.hist[k] && b.hist[k][0] > a.hist[k][0]) n.hist[k] = b.hist[k];
    for (const k of ["name", "examDate"]) if (!n[k] && b[k]) n[k] = b[k];
    if (n.beruf === undefined && b.beruf !== undefined) n.beruf = b.beruf;
    if (a.zettel || b.zettel) { const id = new Set((a.zettel || []).map((/** @type {any} */ z) => z && z.id)); n.zettel = [...(a.zettel || []), ...(b.zettel || []).filter((/** @type {any} */ z) => z && !id.has(z.id))].slice(-30); }
    return n;
  }
  /** @type {any} */ (root).KERN = { STUFEN, tag, tagNr, tagAus, stand, lerne, faellig, dringend, quote, jeBereich, zahl, lesarten, stimmt, liesSicherung, vereine };
})(typeof window !== "undefined" ? window : globalThis);
