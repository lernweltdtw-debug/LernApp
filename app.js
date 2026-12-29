// DTW Prüfungstrainer v2 – Logik. Inhalte: fragen.js (META, KATEGORIEN, THEMEN, WISSEN). Online: online.js (optional).
(function () {
  "use strict";
  const META = window.META || { version: 1, stand: "" };
  const K = window.KERN, RE = window.RECHNEN;
  const BASIS = window.THEMEN || [], PAK = window.PAKETE || [];   // PAK = Fragenpakete aus pakete/*.json (tools/pakete.mjs)
  const TA = BASIS.concat(PAK.flatMap((p) => p.themen));
  const WISS = window.WISSEN || { formeln: [], begriffe: [] };
  const WA = { formeln: WISS.formeln.concat(PAK.flatMap((p) => p.formeln || [])), begriffe: WISS.begriffe.concat(PAK.flatMap((p) => p.begriffe || [])) };
  let T = TA, W = WA;   // T/W = nach Ausbildungsberuf gefiltert (applyBeruf)
  const BI = (d) => '<svg viewBox="0 0 24 24">' + d + "</svg>";
  const BERUFE = [
    ["IM", "Industriemechaniker/in", BI('<path d="M14.7 6.3a4 4 0 0 0-5.4 5.1L3.5 17.2a1.8 1.8 0 0 0 2.6 2.6l5.8-5.8a4 4 0 0 0 5.1-5.4l-2.4 2.4-2.4-.6-.6-2.4z"/>'), "Montage, Instandhaltung, Hydraulik"],
    ["ZM", "Zerspanungsmechaniker/in", BI('<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>'), "Drehen, Fräsen, CNC"],
    ["MT", "Mechatroniker/in", BI('<rect x="6.5" y="6.5" width="11" height="11" rx="2"/><path d="M10 2.5v4M14 2.5v4M10 17.5v4M14 17.5v4M2.5 10h4M2.5 14h4M17.5 10h4M17.5 14h4"/>'), "Mechanik, Elektro, SPS"],
    ["KM", "Konstruktionsmechaniker/in", BI('<path d="M3 20.5h18M4.5 20.5 12 5l7.5 15.5M8.2 20.5 12 13l3.8 7.5M6.4 16.7h11.2"/>'), "Stahlbau, Schweißen, Montage"],
    ["MB", "Metallbauer/in", BI('<path d="m13.5 3.5 7 7-3 3-7-7z"/><path d="M10.5 6.5 3 14l3 3 7.5-7.5M5 19.5l1-1"/>'), "Schweißen, Biegen, Schneiden"],
    ["EB", "Elektroniker/in für Betriebstechnik", BI('<path d="M13 2.5 4.5 13.5h6.5l-1 8 8.5-11h-6.5z"/>'), "Schutzmaßnahmen, Antriebe, Steuerung"],
    ["TE", "Staatl. gepr. Techniker/in", BI('<path d="M12 4 2.500 8.500 12 13l9.500-4.500z"/><path d="M6.500 10.500V16c1.500 1.700 3.300 2.500 5.500 2.500s4-.8 5.500-2.500v-5.500M21.500 8.500V14"/>'), "BWL, Qualität, CNC, CAD, Mathe"],
  ];
  // Technikerschule: Grundlagenbereiche der Metallberufe plus alle Themen mit Kürzel TE; keine Aufteilung in AP1/AP2
  const fuerBeruf = (t, k) => !k || (t.berufe || []).includes(k) || (k === "TE" && "ABCGHIJK".includes(t.bereich));
  const ohneAP = () => S.beruf === "TE", apName = (ap) => (ap ? "AP" + ap : "Techniker"), teile = () => (ohneAP() ? [0] : S.focus ? [S.focus] : [1, 2]);
  const ALLICON = BI('<path d="M12 3.5 2.5 8.5l9.5 5 9.5-5z"/><path d="m2.5 13 9.5 5 9.5-5"/>');
  const BCOL = { A: "#2bb3ff", B: "#ff8a3d", C: "#40d6be", D: "#a78bfa", E: "#ff6b8b", F: "#ffb020", G: "#5ad1ff", H: "#8bd450", I: "#4fa3ff", J: "#ffd23f", K: "#c084fc", L: "#34d399", M: "#ff5d5d", N: "#94a3b8", O: "#2dd4bf", P: "#9aa6b2", Q: "#f472b6", R: "#facc15", S: "#38bdf8", T: "#fb923c", U: "#f87171", V: "#a3e635" };
  const badge = (k) => `<span class="bk" style="--c:${BCOL[k] || "#8b99a8"}">${k || "·"}</span>`;
  const berufName = (k) => (BERUFE.find((b) => b[0] === k) || [k, "Alle Berufe"])[1];
  const berufIcon = (k) => (BERUFE.find((b) => b[0] === k) || [0, 0, ALLICON])[2];
  const nOf = (k) => TA.filter((t) => fuerBeruf(t, k)).reduce((n, t) => n + t.fragen.length, 0);
  const CFG = window.DTW_CONFIG || {};
  const ON = window.Online || { enabled: false, onChange() {}, init: () => Promise.resolve(false), isPro: false };
  const DEV = /[?&]dev=1/.test(location.search);
  const BER = { A: "Prüfen & Messen", B: "Werkstoffe & Wärmebehandlung", C: "Spanende Fertigung & CNC", D: "Manuelle Fertigung", E: "Trennen & Umformen", F: "Fügen", G: "Maschinenelemente", H: "Mechanik & Berechnung", I: "Pneumatik & Hydraulik", J: "Elektrotechnik", K: "Steuerung & SPS", L: "Instandhaltung", M: "Arbeitssicherheit", N: "Technisches Zeichnen", O: "Montage & Inbetriebnahme", P: "Wirtschafts- & Sozialkunde", Q: "Qualität & ISO 9001", R: "BWL & Kostenrechnung", S: "CNC Heidenhain iTNC 530", T: "CAD & Inventor", U: "Hochofen & Stahlwerk", V: "Technische Mathematik" };
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const shuffle = (a, rnd) => { a = a.slice(); rnd = rnd || Math.random; for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(rnd() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };
  const mulberry = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const today = () => K.tag(), heuteNr = () => K.tagNr(today());
  const weekId = (d) => { d = d ? new Date(d) : new Date(); const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day); const y = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return t.getUTCFullYear() + "-W" + String(Math.ceil(((t - y) / 864e5 + 1) / 7)).padStart(2, "0"); };

  // ---------------- Speicher ----------------
  const KEY = "dtw-pt-v2";
  function load() {
    let s = null; try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
    if (!s) { s = {}; try { const o = JSON.parse(localStorage.getItem("dtw-lernapp") || "null"); if (o) { s.xp = o.xp || 0; s.q = o.q || {}; s.days = o.days || []; s.name = (o.set && o.set.name) || ""; s.migrated = true; } } catch (e) {} }
    return Object.assign({ xp: 0, q: {}, days: [], name: "", focus: 0, goal: 20, sound: true, theme: "dark", day: { d: "", n: 0, ok: 0 }, week: { id: "", xp: 0 }, exams: [], badges: [], best: { blitz: 0 }, hist: {}, onb: false, devPro: false }, s);
  }
  let S = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  function rollDay() { const d = today(); if (S.day.d !== d) S.day = { d, n: 0, ok: 0 }; const w = weekId(); if (S.week.id !== w) S.week = { id: w, xp: 0 }; }
  rollDay();
  const isPro = () => !!(ON.isPro || (DEV && S.devPro));
  const freeLeft = () => (isPro() ? Infinity : Math.max(0, (CFG.freeDailyLimit || 25) - S.day.n));
  const examsThisWeek = () => S.exams.filter((x) => weekId(x.d) === weekId()).length;

  // ---------------- Level, Liga, Serie ----------------
  const lvlXP = (L) => Math.round(60 * Math.pow(L - 1, 1.6));
  const levelOf = (xp) => { let L = 1; while (L < 99 && lvlXP(L + 1) <= xp) L++; return L; };
  const TITLES = [[1, "Azubi"], [5, "Azubi 2. Lehrjahr"], [9, "Azubi 3. Lehrjahr"], [13, "Facharbeiter"], [18, "Geselle"], [24, "Vorarbeiter"], [30, "Meister"], [38, "Techniker"], [48, "Ingenieur"], [60, "Legende"]];
  const titleOf = (L) => TITLES.filter((x) => L >= x[0]).pop()[1];
  const LEAGUES = [{ n: "Bronze", x: 0, c: "#c98a52" }, { n: "Silber", x: 150, c: "#b9c3cc" }, { n: "Gold", x: 400, c: "#ffc21a" }, { n: "Platin", x: 900, c: "#40d6be" }, { n: "Diamant", x: 1800, c: "#7fb8ff" }];
  const leagueOf = (wx) => LEAGUES.filter((l) => wx >= l.x).pop();
  function streak() { const set = new Set(S.days); let n = 0; let d = heuteNr(); if (!set.has(K.tagAus(d))) d--; while (set.has(K.tagAus(d))) { n++; d--; } return n; }

  // ---------------- Feedback: Ton, Vibration, Konfetti, Toast ----------------
  let AC = null;
  function sound(kind) {
    if (!S.sound) return;
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const t0 = AC.currentTime; const N = { ok: [880, 1320], no: [220, 160], lvl: [660, 880, 1320] }[kind] || [880];
      N.forEach((f, i) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = kind === "no" ? "square" : "sine"; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t0 + i * 0.09); g.gain.exponentialRampToValueAtTime(0.12, t0 + i * 0.09 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + i * 0.09 + 0.16); o.connect(g).connect(AC.destination); o.start(t0 + i * 0.09); o.stop(t0 + i * 0.09 + 0.18); });
    } catch (e) {}
  }
  const vib = (ms) => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };
  function confetti(n) {
    const cv = $("fx"), cx = cv.getContext("2d"); cv.width = innerWidth; cv.height = innerHeight; const cols = ["#40d6be", "#2bb3ff", "#ffc21a", "#ff4a6e", "#ffffff"];
    const P = Array.from({ length: n }, () => ({ x: cv.width / 2, y: cv.height * 0.35, vx: (Math.random() - 0.5) * 12, vy: -Math.random() * 12 - 4, c: cols[(Math.random() * cols.length) | 0], s: 4 + Math.random() * 5, r: Math.random() * 6 }));
    let f = 0; (function step() { f++; cx.clearRect(0, 0, cv.width, cv.height); P.forEach((p) => { p.vy += 0.35; p.x += p.vx; p.y += p.vy; p.r += 0.2; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = p.c; cx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); cx.restore(); }); if (f < 90) requestAnimationFrame(step); else cx.clearRect(0, 0, cv.width, cv.height); })();
  }
  let toastT = null;
  function toast(msg) { const el = $("toast"); el.textContent = msg; el.classList.remove("hidden"); el.classList.remove("in"); void el.offsetWidth; el.classList.add("in"); clearTimeout(toastT); toastT = setTimeout(() => el.classList.add("hidden"), 2600); }
  const BADGES = [
    { id: "first", ic: "🎯", t: "Erste Antwort" }, { id: "streak3", ic: "🔥", t: "3 Tage Serie" }, { id: "streak7", ic: "🔥", t: "7 Tage Serie" }, { id: "c100", ic: "💯", t: "100 richtig" },
    { id: "c500", ic: "🏅", t: "500 richtig" }, { id: "exam", ic: "🎓", t: "Prüfung bestanden" }, { id: "exam1", ic: "🏆", t: "Note 1 in der Simulation" }, { id: "blitz20", ic: "⚡", t: "20 im Blitz" },
    { id: "combo10", ic: "🚀", t: "10er-Kombo" }, { id: "duel", ic: "⚔️", t: "Duell gewonnen" }, { id: "lvl10", ic: "⭐", t: "Level 10" }, { id: "lvl25", ic: "🌟", t: "Level 25" },
  ];
  function award(id) { if (S.badges.includes(id)) return; S.badges.push(id); const b = BADGES.find((x) => x.id === id); if (b) { toast(`Abzeichen: ${b.ic} ${b.t}`); confetti(60); } save(); }
  function gain(n) {
    if (n <= 0) return; rollDay(); const before = levelOf(S.xp); S.xp += n; S.week.xp += n; if (run) run.xp += n;
    const after = levelOf(S.xp); if (after > before) { toast(`Level ${after} – ${titleOf(after)}!`); sound("lvl"); confetti(140); if (after >= 10) award("lvl10"); if (after >= 25) award("lvl25"); }
    save(); renderTop();
  }

  // ---------------- Fragen-Pool und Fragetypen ----------------
  let ALL = [];
  const ALLF = BASIS.flatMap((t) => t.fragen.map((_, i) => ({ t, i })));   // Duell: immer alle Fragen aus fragen.js, ohne Pakete (gleiche Fragen für Freunde aus anderen Berufen)
  function applyBeruf() {
    T = TA.filter((t) => fuerBeruf(t, S.beruf)); if (ohneAP()) S.focus = 0;
    const ids = new Set(T.map((t) => t.id)), f = (a) => a.filter((x) => !x.thema || ids.has(x.thema));
    W = S.beruf ? { formeln: f(WA.formeln), begriffe: f(WA.begriffe) } : WA;
    if (W.formeln.length < 4 || W.begriffe.length < 4) W = WA;
    ALL = T.flatMap((t) => t.fragen.map((_, i) => ({ t, i })));
  }
  applyBeruf();
  const berufPick = (id) => `<div class="bPick" id="${id}"><div class="bGrid">${BERUFE.map(([k, l, ic, d]) => `<button data-bf="${k}" class="bCard${S.beruf === k ? " on" : ""}"><span class="bIc">${ic}</span><b>${l.replace(/(?<=\w)mechaniker/, "&shy;mechaniker")}</b><small>${d}</small><em>${nOf(k)} Fragen</em></button>`).join("")}</div><button data-bf="" class="bAll${S.beruf === "" ? " on" : ""}"><span class="bIc">${ALLICON}</span><span><b>Anderer Beruf</b><small>Alle ${nOf("")} Fragen anzeigen</small></span><i>›</i></button></div>`;
  function setBeruf(k) { S.beruf = k || ""; save(); applyBeruf(); }
  const kOf = (t, i) => t.id + ":" + (t.fragen[i].k ?? i);   // k = fester Schlüssel, damit der Lernstand beim Ändern der Fragen stimmt
  const inAP = (it, ap) => !ap || (it.t.ap || []).includes(ap);
  const pool = (o) => ALL.filter((it) => inAP(it, o.ap) && (!o.ber || it.t.bereich === o.ber) && (!o.topic || it.t.id === o.topic) && (!o.wrong || (S.q[kOf(it.t, it.i)] && S.q[kOf(it.t, it.i)].last === false)));
  const mastery = (items) => { if (!items.length) return 0; let k = 0; items.forEach((it) => { const r = S.q[kOf(it.t, it.i)]; if (r && r.last && r.c >= 1) k++; }); return Math.round((100 * k) / items.length); };
  // Häufiger falsch / noch nie gesehen bevorzugen
  const weight = (it) => { const r = S.q[kOf(it.t, it.i)]; if (!r) return 3; if (r.last === false) return 5; return K.faellig(r, heuteNr()) ? 4 : Math.max(0.3, 1.5 - r.c * 0.4); };
  const standVon = (it) => S.q[kOf(it.t, it.i)];
  // Wiederholen nach Plan: was heute dran ist, Dringendstes zuerst
  const faellige = (o) => { const h = heuteNr(); return pool(o).filter((it) => K.faellig(standVon(it), h)).sort((a, b) => K.dringend(standVon(b), h) - K.dringend(standVon(a), h)); };
  // Trefferquote je Bereich (alle Antworten), schwächste zuerst; nur Bereiche mit mindestens 5 Antworten
  const quoten = (o) => Object.keys(BER).map((k) => { const it = pool({ ...o, ber: k }), l = it.map(standVon); return { k, it, p: K.quote(l), n: l.reduce((a, r) => a + (r ? r.c + (r.w || 0) : 0), 0) }; }).filter((g) => g.it.length);
  const schwache = (o) => quoten(o).filter((g) => g.n >= 5 && g.p < 85).sort((a, b) => a.p - b.p).slice(0, 3);
  // Rechenaufgaben passend zu Beruf und Prüfungsteil
  const rechPool = (ap) => RE.LISTE.filter((x) => (!ap || x.ap.includes(ap)) && T.some((t) => t.bereich === x.ber));
  const mkNum = (id) => RE.baue(id, (Math.random() * 1e9) | 0);
  const pickNum = (ap, n) => rechPool(ap).map((x) => { const r = S.q["re:" + x.id]; return { id: x.id, w: Math.random() ** (1 / (!r ? 3 : r.last === false ? 5 : K.faellig(r, heuteNr()) ? 4 : 0.5)) }; }).sort((a, b) => b.w - a.w).slice(0, n).map((x) => mkNum(x.id));
  // Gleichmäßig über die Bereiche ziehen (Techniker-Simulation)
  const verteilt = (items, n) => { const g = {}; shuffle(items).forEach((it) => (g[it.t.bereich] = g[it.t.bereich] || []).push(it)); const l = shuffle(Object.values(g)), out = []; for (let i = 0; out.length < n && l.some((x) => x.length > i); i++) l.forEach((x) => x[i] && out.length < n && out.push(x[i])); return shuffle(out); };
  const pickWeighted = (items, n) => { const a = items.map((it) => ({ it, w: Math.random() ** (1 / weight(it)) })); a.sort((x, y) => y.w - x.w); return a.slice(0, n).map((x) => x.it); };
  function mkMC(it, rnd) { const f = it.t.fragen[it.i], o = shuffle(f.a.map((_, k) => k), rnd); return { type: "mc", t: it.t, i: it.i, key: kOf(it.t, it.i), q: f.q, opts: o.map((k) => f.a[k]), correct: o.indexOf(f.r), ord: o, e: f.e, img: f.img }; }
  function mkTF(it) { const f = it.t.fragen[it.i], truth = Math.random() < 0.5; const k = truth ? f.r : shuffle(f.a.map((_, x) => x).filter((x) => x !== f.r))[0]; return { type: "tf", t: it.t, i: it.i, key: kOf(it.t, it.i), q: f.q, claim: f.a[k], truth, right: f.a[f.r], e: f.e, img: f.img }; }
  const shortDef = (s) => { s = String(s).split(/(?<=\.)\s/)[0]; return s.length > 110 ? s.slice(0, 107) + "…" : s; };
  function mkMatch() { const seen = new Set(), b = shuffle(W.begriffe).filter((x) => (seen.has(x.w) ? false : seen.add(x.w))).slice(0, 4); return { type: "match", pairs: b.map((x, k) => ({ id: k, w: x.w, d: shortDef(x.e) })), right: shuffle(b.map((_, k) => k)) }; }
  function mkFormula() {
    const uniq = []; const fs = new Set(); W.formeln.forEach((x) => { if (!fs.has(x.f)) { fs.add(x.f); uniq.push(x); } });
    const tgt = uniq[(Math.random() * uniq.length) | 0], dis = shuffle(uniq.filter((x) => x.f !== tgt.f && x.t !== tgt.t)).slice(0, 2); const opts = shuffle([tgt, ...dis]);
    return { type: "formula", q: tgt.t, opts: opts.map((x) => x.f), correct: opts.indexOf(tgt), e: tgt.n };
  }

  // ---------------- Navigation ----------------
  const VIEWS = ["start", "home", "learn", "exam", "rank", "me", "quiz", "result", "scan"];
  let cur = "home";
  function show(v) {
    VIEWS.forEach((x) => $("v-" + x).classList.toggle("hidden", x !== v)); cur = v;
    document.querySelectorAll("#tabs button").forEach((b) => { const on = b.dataset.v === v; b.classList.toggle("on", on); if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); }); $("tMe").classList.toggle("on", v === "me");
    const full = v === "quiz" || v === "start"; $("tabs").classList.toggle("hidden", full); document.querySelector(".top").classList.toggle("hidden", full);
    if (v !== "quiz") still();
    window.scrollTo(0, 0);
  }
  function go(v) { stopTimer(); ({ scan: renderScan, home: renderHome, learn: renderLearn, exam: renderExam, rank: renderRank, me: renderMe }[v] || renderHome)(); show(v); }
  document.querySelectorAll("#tabs button").forEach((b) => (b.onclick = () => { if (b.dataset.v === "scan" && cur === "scan" && scan.step !== "busy") scan = { step: "start" }; go(b.dataset.v); }));
  $("tMe").onclick = () => go("me");
  $("brandBtn").onclick = () => go("home");
  $("tBeruf").onclick = (e) => { e.stopPropagation(); berufSheet(); };

  const ICON = {
    bolt: '<svg viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>', mix: '<svg viewBox="0 0 24 24"><path d="M4 7h4l8 10h4M4 17h4l2.5-3M14 10l2-3h4M18 4l3 3-3 3M18 14l3 3-3 3"/></svg>',
    tf: '<svg viewBox="0 0 24 24"><path d="m4 12 4 4 8-9"/><path d="m14 14 6 6M20 14l-6 6"/></svg>', link: '<svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1"/><path d="M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/></svg>',
    ziel: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4"/><path d="M12 12h.01"/></svg>', fx: '<svg viewBox="0 0 24 24"><path d="M4 18c2 0 3-1 3.5-3l2-8C10 5 11 4 13 4M6 10h6M14 9l6 8M20 9l-6 8"/></svg>', redo: '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 3-6.2"/><path d="M4 4v4h4"/></svg>',
    prop: '<svg viewBox="0 0 24 24"><path d="M7 7h10a5 5 0 0 1 5 5.5c0 3-1 5.5-3 5.5-1.700 0-2.500-3-4-3H9c-1.500 0-2.300 3-4 3-2 0-3-2.500-3-5.500A5 5 0 0 1 7 7z"/><path d="M8 9.500v3M6.500 11h3M15.500 10h.01M17.500 12h.01"/></svg>', flag: '<svg viewBox="0 0 24 24"><path d="M6 21V4M6 4.500c4-2 7 2 12 0v9c-5 2-8-2-12 0"/></svg>', lock: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>', sword: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6L9 21l-3-3L17 7M4 14l6 6M3 21l3-3"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>', check: '<svg viewBox="0 0 24 24"><path d="m5 12 5 5 9-10"/></svg>', play: '<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg>',
    spark: '<svg viewBox="0 0 24 24"><path d="M11 3.5 13 9l5.5 2-5.5 2-2 5.5L9 13l-5.5-2L9 9z"/><path d="M18.5 15.5v5M16 18h5"/></svg>', img: '<svg viewBox="0 0 24 24"><rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="m4 17 5-4 3 2.5 4-4.5 4.5 5"/></svg>', send: '<svg viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6"/></svg>', back: '<svg viewBox="0 0 24 24"><path d="m14.5 5-7 7 7 7"/></svg>',
    cam: '<svg viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>', doc: '<svg viewBox="0 0 24 24"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 12h7M9 16h7"/></svg>',
  };
  let ringN = 0; const ring = (pct, size, stroke, col, inner) => { const r = (size - stroke) / 2, c = 2 * Math.PI * r, gid = "g" + ++ringN; return `<div class="rw" style="width:${size}px;height:${size}px"><svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="${stroke}" class="rb"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="${stroke}" stroke="${col || "url(#" + gid + ")"}" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - Math.max(0, Math.min(1, pct / 100)))}" transform="rotate(-90 ${size / 2} ${size / 2})" class="rf"/><defs><linearGradient id="${gid}" x1="0" x2="1"><stop offset="0" stop-color="#40d6be"/><stop offset="1" stop-color="#2bb3ff"/></linearGradient></defs></svg>${inner ? `<div class="ringIn">${inner}</div>` : ""}</div>`; };
  const bar = (pct, cls) => `<div class="bar ${cls || ""}"><i style="width:${Math.max(0, Math.min(100, pct))}%"></i></div>`;
  const proTag = () => (isPro() ? "" : `<span class="lock">${ICON.lock}PRO</span>`);

  function renderTop() {
    rollDay(); const s = streak();
    $("tStreak").innerHTML = `🔥 ${s}`; $("tStreak").classList.toggle("dim", !S.days.includes(today()));
    $("tAvL").textContent = (((ON.profile && ON.profile.name) || S.name || "A")[0] || "A").toUpperCase(); $("tMe").classList.toggle("isPro", isPro()); $("tBeruf").textContent = berufName(S.beruf); $("tPro").classList.toggle("hidden", !isPro());
  }

  // ---------------- DTW MEISTER (Assistent, Figur aus den DTW-Videos) ----------------
  const POSE = { idle: [10, -8, -10, 8, 0, "smile"], wave: [-150, -25, -10, 8, 4, "happy"], explain: [-55, -45, 20, 40, 3, "smile"], think: [40, 145, -10, 8, 8, "flat"], cheer: [-160, 0, 160, 0, -4, "happy"], thumb: [-60, -120, -10, 8, -4, "happy"], point: [-55, 8, -12, 10, 8, "smile"], shrug: [-35, -100, 35, 100, 8, "flat"] };
  let meiN = 0;
  function meister(pose, crop) {
    const [ru, rf, lu, lf, hd, mouth] = POSE[pose] || POSE.idle, id = "mc" + ++meiN, L = "#14181d", K = "#f3f5f7";
    const arm = (x, u, f, c) => `<g transform="rotate(${u} ${x} -270)"><g class="${c}"><path d="M${x} -270V-198" stroke="#5d7189" stroke-width="26"/><path d="M${x} -270V-198" stroke="#2e3d4f" stroke-width="18"/><g transform="rotate(${f} ${x} -198)"><path d="M${x} -198V-134" stroke="${L}" stroke-width="24"/><path d="M${x} -198V-134" stroke="${K}" stroke-width="15"/>${pose === "thumb" && x > 0 ? `<rect x="${x - 6}" y="-124" width="12" height="28" rx="6" fill="${K}" stroke="${L}" stroke-width="4"/>` : ""}<circle cx="${x}" cy="-128" r="15" fill="${K}" stroke="${L}" stroke-width="5"/></g></g></g>`;
    const M = { smile: `<path d="M-20 -332Q0 -316 20 -332" stroke="${L}" stroke-width="5"/>`, happy: `<path d="M-22 -334Q0 -306 22 -334Z" fill="#7a2430" stroke="${L}" stroke-width="5"/>`, flat: `<path d="M-13 -326H13" stroke="${L}" stroke-width="5"/>` };
    const box = crop === "head" ? "-100 -474 232 232" : crop === "full" ? "-140 -484 290 500" : "-128 -480 266 300";
    return `<svg class="mei ${crop || "bust"} p-${pose}" viewBox="${box}" aria-hidden="true"><defs><linearGradient id="${id}"><stop stop-color="#40d6be"/><stop offset="1" stop-color="#2b8fff"/></linearGradient></defs>
      ${crop === "full" ? `<path d="M-43 -152H-9L-13 -14H-43ZM43 -152H9L13 -14H43Z" fill="#4d5866" stroke="${L}" stroke-width="5"/><ellipse cx="-38" cy="-8" rx="30" ry="13" fill="#1b1f24" stroke="#3a414b" stroke-width="3"/><ellipse cx="38" cy="-8" rx="30" ry="13" fill="#1b1f24" stroke="#3a414b" stroke-width="3"/>` : ""}
      <g class="meiB">${crop === "head" ? "" : `<path d="M-60 -282Q-64 -290 -50 -292H50Q64 -290 60 -282L54 -146Q52 -136 40 -136H-40Q-52 -136 -54 -146Z" fill="#2e3d4f" stroke="#5d7189" stroke-width="4"/><path d="M-18 -292 0 -268 18 -292" stroke="#40d6be" stroke-width="5"/><rect x="16" y="-248" width="24" height="22" rx="4" stroke="#40d6be" stroke-width="3"/>${arm(-58, lu, lf, "")}`}
      <g transform="rotate(${hd} 0 -296)"><path d="M-11 -306h22v22h-22z" fill="${K}" stroke="${L}" stroke-width="4"/><g transform="translate(0 -296) scale(1.2) translate(0 296)"><circle cy="-364" r="62" fill="${K}" stroke="${L}" stroke-width="5"/><path d="M-60 -376Q-58 -432 0 -434Q58 -432 60 -376Z" fill="url(#${id})" stroke="${L}" stroke-width="5"/><path d="M40 -382Q86 -386 104 -372Q86 -364 52 -368Z" fill="#1f6fd1" stroke="${L}" stroke-width="5"/><text y="-391" text-anchor="middle" class="meiT">DTW</text>
      <g class="meiE"><ellipse cx="-21" cy="-354" rx="6.5" ry="9.5" fill="${L}"/><ellipse cx="21" cy="-354" rx="6.5" ry="9.5" fill="${L}"/></g><g class="meiM">${M[mouth]}</g></g></g>${crop === "head" ? "" : arm(58, ru, rf, "meiA")}</g></svg>`;
  }
  const meiRow = (pose, html, cls) => `<div class="meiR ${cls || ""}">${meister(pose, "full")}<div class="bub">${html}</div></div>`;
  // Was der Meister auf der Startseite sagt: kurz, passend zum Stand, mit genau einer Aktion
  let tipI = 0;
  function meiTips() {
    const goal = S.goal || 20, rest = Math.max(0, goal - S.day.ok), wrongN = pool({ ap: S.focus, wrong: true }).length, st = streak(), out = [];
    const tried = Object.keys(BER).map((k) => ({ k, it: pool({ ber: k, ap: S.focus }) })).filter((g) => g.it.some((x) => S.q[kOf(x.t, x.i)])).map((g) => ({ ...g, m: mastery(g.it) })).filter((g) => g.m < 60).sort((a, b) => a.m - b.m)[0];
    if (!S.tour) out.push(["wave", "Soll ich dir kurz die App zeigen?", "Rundgang", tour]);
    if (S.tour && !planTage() && (S.planFrage || []).length < 4) { const f = (S.planFrage = S.planFrage || []); if (!f.includes(today())) { f.push(today()); save(); } if (f.length < 4) out.push(["explain", "Wann ist deine Prüfung? Ich mache dir einen Lernplan.", "Eintragen", terminSheet]); }
    if (!rest) out.push(["cheer", "Tagesziel geschafft. Noch eine Blitzrunde?", "Los", () => startMode("blitz", { ap: S.focus })]);
    else if (!S.day.ok && st > 1) out.push(["thumb", `${st} Tage am Stück. Heute weitermachen?`, "Weiter", () => startMode("mix", { ap: S.focus })]);
    else out.push(["explain", `Noch ${rest} ${rest === 1 ? "Frage" : "Fragen"} bis zum Tagesziel.`, "Los", () => startMode("mix", { ap: S.focus })]);
    if (faellige({ ap: S.focus }).length >= 5) out.push(["think", "Heute sind Wiederholungen dran. So bleibt es hängen.", "Wiederholen", () => startMode("faellig", { ap: S.focus })]);
    if (isPro() && wrongN >= 3) out.push(["think", `${wrongN} Fehler sind noch offen.`, "Ausbessern", () => startMode("wrong", { ap: S.focus })]);
    if (tried) out.push(["point", `${BER[tried.k]}: Da geht noch was.`, "Üben", () => startMode("train", { ber: tried.k, ap: S.focus })]);
    out.push(["shrug", "Hängst du bei einer Aufgabe?", "Foto machen", () => { scan = { step: "start" }; go("scan"); }]);
    return out;
  }
  function drawMei() {
    const box = $("hMei"); if (!box) return; const T2 = meiTips(), t = T2[tipI % T2.length], name = (ON.profile && ON.profile.name) || S.name || "";
    box.innerHTML = `<button class="meiBtn" id="meiNext" aria-label="Nächster Tipp vom DTW Meister">${meister(t[0])}</button><div class="bub" aria-live="polite"><b>Hallo${name ? " " + esc(name) : ""}!</b><p>${esc(t[1])}</p><button class="bubGo" id="meiGo">${t[2]} ›</button></div>`;
    $("meiNext").onclick = () => { tipI++; drawMei(); }; $("meiGo").onclick = t[3];
  }
  // Rundgang: Meister zeigt nacheinander auf die Bereiche
  function tour() {
    const ST = [["#tabs [data-v=learn]", "wave", "Lernen", "Alle Themen, Training und Formeln."], ["#tabs [data-v=scan]", "thumb", "DTW KI", "Aufgabe fotografieren, ich erkläre dir den Weg."], ["#tabs [data-v=exam]", "think", "Prüfung", ohneAP() ? "Simulation mit Zeit und Auswertung." : "AP1 und AP2 üben wie in echt, mit Note."], ["#tabs [data-v=rank]", "cheer", "Spielen", "Kurze Pause, Duelle und Rangliste."], ["#tMe", "idle", "Profil", "Dein Fortschritt und die Einstellungen."]];
    if (cur !== "home") go("home"); window.scrollTo(0, 0);
    const old = $("tour"); if (old) old.remove();
    const el = document.createElement("div"); el.id = "tour"; el.className = "tour"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Rundgang"); document.body.appendChild(el);
    let i = 0;
    const end = () => { S.tour = true; save(); window.removeEventListener("resize", draw); document.removeEventListener("keydown", key); el.remove(); tipI = 0; if (cur === "home") renderHome(); };
    const key = (e) => { if (e.key === "Escape") end(); };
    const draw = () => {
      const [q, pose, t, d] = ST[i], r = document.querySelector(q).getBoundingClientRect(), p = q === "#tMe" ? 6 : 2, up = q.includes("scan") ? 20 : 0;
      el.innerHTML = `<i class="spot" style="left:${r.left - p}px;top:${r.top - p - up}px;width:${r.width + 2 * p}px;height:${r.height + 2 * p + up}px;border-radius:${q === "#tMe" ? "50%" : "18px"}"></i><div class="tourP">${meister(pose)}<div class="bub"><b>${t}</b><p>${d}</p></div><div class="tourB"><button class="link" id="tSkip">${i < ST.length - 1 ? "Überspringen" : ""}</button><span>${ST.map((_, k) => `<i class="${k === i ? "on" : ""}"></i>`).join("")}</span><button class="btn sm" id="tNext">${i < ST.length - 1 ? "Weiter" : "Los geht's"}</button></div></div>`;
      $("tSkip").onclick = end; $("tNext").onclick = () => { if (++i >= ST.length) end(); else draw(); }; $("tNext").focus({ preventScroll: true });
    };
    window.addEventListener("resize", draw); document.addEventListener("keydown", key); draw();
  }

  // ---------------- START ----------------
  function renderHome() {
    renderTop(); spielPunkt(); const goal = S.goal || 20, left = freeLeft(), dayPct = Math.min(100, (S.day.ok / goal) * 100);
    const dueN = faellige({ ap: S.focus }).length;
    const ready = (ap) => { const m = mastery(pool({ ap })); return `<button class="rdy" data-ap="${ap}" aria-label="Prüfungsreife ${apName(ap)}: ${m} Prozent">${ring(m, 92, 8, `var(--ap${ap})`, `<b>${m}<i>%</i></b>`)}<span>${ap ? "AP" + ap : "Alle Bereiche"}</span></button>`; };
    const quick = (m, ic, t, col, pro) => `<button class="qk" data-m="${m}" style="--c:${col}"><span class="mi">${ic}</span><b>${t}</b>${pro && !isPro() ? `<i class="qkL">${ICON.lock}</i>` : ""}</button>`;
    $("v-home").innerHTML = `
      <div class="meiR home" id="hMei"></div>
      ${planZeile()}
      <button class="cta" id="hGo"><span class="ctaTx"><b>Weiter lernen</b><span class="ctaGoal"><span class="ctaBar"><i style="width:${dayPct}%"></i></span>${Math.min(S.day.ok, goal)} / ${goal} heute</span></span>${ICON.play}</button>
      ${!isPro() && left <= 5 ? `<p class="freeNote">${left > 0 ? `Noch <b>${left}</b> Gratis-Fragen heute` : "Gratis-Limit für heute erreicht"} · <a href="#" id="hPro">Pro</a></p>` : ""}
      <h3 class="sec">Prüfungsreife</h3>
      <div class="card rdyC${teile().length === 1 ? " one" : ""}">${teile().map(ready).join("")}</div>
      <h3 class="sec">Schnelltraining<button class="secLink" id="hAll">Alle</button></h3>
      <div class="qks">${quick("blitz", ICON.bolt, "Blitz", "#ffc21a")}${quick("tf", ICON.tf, "Richtig/\u200bFalsch", "#40d6be")}${quick("faellig", ICON.redo, dueN ? `Wiederholen (${dueN > 99 ? "99+" : dueN})` : "Wiederholen", "#ff4a6e")}</div>`;
    drawMei();
    if ($("hPlan")) $("hPlan").onclick = planLos;
    $("hGo").onclick = () => startMode("mix", { ap: S.focus });
    $("hAll").onclick = () => { learnTab = "train"; go("learn"); };
    $("v-home").querySelectorAll(".qk[data-m]").forEach((b) => (b.onclick = () => startMode(b.dataset.m, { ap: S.focus })));
    $("v-home").querySelectorAll(".rdy").forEach((b) => (b.onclick = () => go("exam")));
    const hp = $("hPro"); if (hp) hp.onclick = (e) => { e.preventDefault(); proSheet(); };
  }
  function tile(m, ic, t, s, col, extra, pro) { const locked = pro && !isPro(); return `<button class="mode${locked ? " locked" : ""}" data-m="${m}" style="--c:${col}"><span class="mi">${ic}</span><b>${t}</b><small>${s}</small>${locked ? proTag() : ""}</button>`; }

  // ---------------- LERNPAUSE: Spiel „Flugmeister“ (pause/, eigene Seite im Vollbild-Rahmen) ----------------
  const flugStand = () => { try { return JSON.parse(localStorage.getItem("dtw-flug") || "{}"); } catch (e) { return {}; } };
  const spielPunkt = () => { const b = document.querySelector("#tabs [data-v=rank]"); if (b) b.classList.toggle("neu", !flugStand().sterne); };
  function pauseCard(id) { const d = flugStand(), n = Math.min(10, d.frei || 1), neu = !d.sterne; return `<button class="pauseC" id="${id}"><span><b>Lernpause${neu ? "<em>NEU</em>" : ""}</b><small>${d.frei > 10 ? "Alle Levels geschafft" : "Flugmeister · Level " + n}${d.rekord ? "<br>Highscore " + d.rekord : ""}</small></span><i>Spielen</i></button>`; }
  function lernpause(woche) {
    if ($("flug")) return; const el = document.createElement("div"); el.id = "flug"; el.className = "flug"; el.innerHTML = `<iframe src="pause/index.html${woche === true ? "?woche" : ""}" title="Lernpause: Flugmeister"></iframe>`;
    let it = null; const zurueck = () => zu(true), alt = document.activeElement;
    function zu(ausVerlauf) { if (!el.isConnected) return; removeEventListener("popstate", zurueck); delete window.FLUG; el.remove(); document.body.style.overflow = ""; if (ausVerlauf !== true) history.back(); renderTop(); spielPunkt(); if (cur === "home") renderHome(); if (cur === "rank") renderRank(); if (alt && alt.isConnected) alt.focus({ preventScroll: true }); }
    // Weiterfliegen nur mit richtiger Prüfungsfrage: zählt für den Lernstand, aber nicht gegen das Gratis-Limit
    window.FLUG = { ton: () => S.sound, frage: () => { const p = pickWeighted(pool({ ap: S.focus }).filter((x) => !/\.jpg$/.test(x.t.fragen[x.i].img || "")), 1); if (!p.length) return null; it = mkMC(p[0]); return { q: it.q, opts: it.opts, correct: it.correct, e: it.e }; }, antwort: (ok) => { if (!it) return; record({ ...it, src: "Lernpause" }, ok); if (ok) gain(10); it = null; }, zu, woche: (w) => flugMelden(w) };
    history.pushState({ flug: 1 }, ""); addEventListener("popstate", zurueck); document.body.style.overflow = "hidden"; document.body.appendChild(el); el.firstChild.onload = () => el.firstChild.contentWindow.focus();
  }

  // ---------------- LERNZETTEL-SCANNER (v79) ----------------
  // Texterkennung läuft komplett auf dem Gerät (Tesseract.js, Apache-2.0). Kein Foto verlässt das Handy.
  const STOP = new Set("aber alle allem allen aller alles also auch auf aus bei beim bis dann das dass dem den denen der des die dies diese diesem diesen dieser dieses doch durch ein eine einem einen einer eines etwa für gegen hat hatte hier ihre ihren ist jede jeder jedes kann kein keine können man mehr mit muss nach nicht noch nur oder ohne sehr sein seine sich sie sind soll sollen sowie über und unter vom von vor wann was weil welche welcher welches wenn werden wie wird wir wo zum zur zwei drei bzw usw etc sowie damit dabei dafür werden wurde wurden haben aufgabe aufgaben antwort frage fragen nenne nennen erkläre erklären beschreibe beschreiben".split(" "));
  const fold = (s) => String(s).toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");
  const stem = (w) => { w = fold(w); for (const x of ["ungen", "ung", "heit", "keit", "ern", "en", "er", "es", "e", "n", "s"]) if (w.length > x.length + 4 && w.endsWith(x)) return w.slice(0, -x.length); return w; };
  const toks = (s) => (fold(s).match(/[a-z0-9]{4,}/g) || []).filter((w) => !STOP.has(w) && !/^\d+$/.test(w)).map(stem);
  let IDX = null;
  function scanIndex() {
    if (IDX) return IDX;
    const docs = TA.map((t) => { const words = [...toks(t.titel), ...toks(t.titel), ...toks(t.titel)]; t.fragen.forEach((f) => words.push(...toks(f.q), ...toks(f.a[f.r]), ...toks(f.e))); WA.begriffe.filter((b) => b.thema === t.id).forEach((b) => words.push(...toks(b.w), ...toks(b.w), ...toks(b.e))); const tf = {}; words.forEach((w) => (tf[w] = (tf[w] || 0) + 1)); return { t, tf, n: words.length }; });
    const df = {}; docs.forEach((d) => Object.keys(d.tf).forEach((w) => (df[w] = (df[w] || 0) + 1)));
    const idf = (w) => Math.log((docs.length + 1) / ((df[w] || 0) + 0.5));
    const qs = []; TA.forEach((t) => t.fragen.forEach((f, i) => qs.push({ t, i, f, set: new Set(toks(f.q + " " + f.a[f.r])) })));
    return (IDX = { docs, idf, qs, df });
  }
  function analyze(text) {
    const X = scanIndex(), nt = toks(text), uniq = [...new Set(nt)];
    const topics = X.docs.map((d) => { let s = 0; const hit = []; uniq.forEach((w) => { if (d.tf[w]) { s += X.idf(w) * Math.min(3, 1 + Math.log(d.tf[w])); hit.push(w); } }); return { t: d.t, s: s / Math.sqrt(10 + uniq.length), hit: hit.length, mine: !S.beruf || (d.t.berufe || []).includes(S.beruf) }; })
      .filter((x) => x.hit >= 2 && x.s > 1.2).sort((a, b) => b.s + (b.mine ? 0.4 : 0) - (a.s + (a.mine ? 0.4 : 0))).slice(0, 5);
    const lines = text.split(/\n+/).map((l) => l.trim()).filter((l) => l.length > 8);
    const tasks = lines.filter((l) => /\?\s*$/.test(l) || /^(\d+[.)]|[a-h]\)|aufgabe)/i.test(l)).slice(0, 8).map((l) => {
      const set = new Set(toks(l)); if (set.size < 2) return { l };
      let best = null, bs = 0; X.qs.forEach((q) => { let s = 0, n = 0; set.forEach((w) => { if (q.set.has(w)) { s += X.idf(w); n++; } }); const sc = n >= 2 ? s / (Math.sqrt(set.size) * Math.sqrt(q.set.size)) : 0; if (sc > bs) { bs = sc; best = q; } });
      return { l, m: bs > 0.55 ? best : null };
    });
    const ft = new Set(nt);
    const seen = new Set(), terms = WA.begriffe.filter((b) => { const k = toks(b.w); if (!k.length || seen.has(b.w)) return false; const hit = k.every((w) => ft.has(w)) || fold(text).includes(fold(b.w)); if (hit) seen.add(b.w); return hit; }).slice(0, 8);
    const fseen = new Set(), forms = WA.formeln.filter((f) => { if (fseen.has(f.f)) return false; const k = toks(f.t); const hit = k.length && k.filter((w) => ft.has(w)).length >= Math.max(1, Math.ceil(k.length * 0.6)); if (hit) fseen.add(f.f); return hit; }).slice(0, 5);
    return { topics, tasks, terms, forms, qs: makeQs(text) };
  }
  // Eigene Fragen aus dem Zettel: Begriff–Erklärung-Paare + Lückentexte (Zahlen mit Einheit, Fachbegriffe)
  function makeQs(text) {
    const out = [], X = scanIndex();
    const pairs = []; text.split(/\n+/).forEach((l) => { const m = l.trim().match(/^[-•*·]?\s*([A-ZÄÖÜa-zäöüß][\wÄÖÜäöüß\-/ ]{1,38}?)\s*(?::|=|–|—| - |→|->)\s*(.{6,220})$/); if (m && !/\d\s*$/.test(m[1]) && m[1].split(" ").length <= 4) pairs.push({ w: m[1].trim(), d: m[2].trim().replace(/[;,.]$/, "") }); });
    const pw = [...new Set(pairs.map((p) => p.w))];
    if (pw.length >= 3) pairs.slice(0, 8).forEach((p) => { const dis = shuffle(pw.filter((w) => w !== p.w)).slice(0, 2); const o = shuffle([p.w, ...dis]); out.push({ type: "mc", q: `Welcher Begriff passt zu: „${p.d}“?`, opts: o, correct: o.indexOf(p.w), e: `Laut deinem Lernzettel: ${p.w} – ${p.d}.` }); });
    const flat = text.replace(/-\n(?=[a-zäöü])/g, "").replace(/\n(?![-•*·\d])/g, " ").replace(/\s+/g, " ");
    const sents = (flat.match(/[^.!?\n]{25,260}[.!?]/g) || []).map((s) => s.trim()).filter((s) => !/\?$/.test(s) && !/^(\d+[.)]|[a-h]\))/.test(s));
    const UNIT = /(\d+(?:[.,]\d+)?)\s?(mm|cm|dm|km|m|µm|kg|g|t|kN|N\/mm²|Nm|N|MPa|bar|°C|K|%|kV|mV|V|mA|A|kW|W|Hz|1\/min|min|s|h|l|Ω)(?![\wÄÖÜäöü])/;
    const fmt = (v, dec) => v.toFixed(dec).replace(".", ",");
    const domain = (w) => { const s = stem(w); return w.length >= 6 && X.df[s] && X.df[s] <= Math.max(3, X.docs.length * 0.06); };
    const nouns = [...new Set((flat.match(/(?<=\s)[A-ZÄÖÜ][a-zäöüß]{6,}(?:-[A-ZÄÖÜ]?[a-zäöüß]+)?/g) || []))];
    sents.forEach((s) => {
      if (out.length >= 14) return;
      const m = s.match(UNIT);
      if (m) { const dec = (m[1].split(/[.,]/)[1] || "").length, v = parseFloat(m[1].replace(",", ".")); if (v > 0) { const cand = shuffle([v * 10, v / 10, v * 2, v / 2, v * 1.5]).filter((x) => fmt(x, dec) !== m[1].replace(".", ",") && Number(fmt(x, dec).replace(",", ".")) > 0).slice(0, 2); if (cand.length === 2) { const right = m[1].replace(".", ",") + " " + m[2]; const o = shuffle([right, ...cand.map((x) => fmt(x, dec) + " " + m[2])]); out.push({ type: "mc", q: "Ergänze: „" + s.replace(m[0], "_____") + "“", opts: o, correct: o.indexOf(right), e: "Aus deinem Lernzettel: „" + s + "“" }); return; } } }
      const ws = (s.match(/[A-ZÄÖÜ][a-zäöüß]{5,}(?:-[A-ZÄÖÜ]?[a-zäöüß]+)?/g) || []).filter((w, k) => k > 0 || !s.startsWith(w) || domain(w));
      const key = ws.filter(domain).sort((a, b) => b.length - a.length)[0] || ws.filter((w) => w.length >= 8).sort((a, b) => b.length - a.length)[0];
      if (!key) return;
      const pool2 = shuffle([...nouns.filter((w) => w !== key && stem(w) !== stem(key) && !s.includes(w)), ...WA.begriffe.map((b) => b.w).filter((w) => /^[A-ZÄÖÜ]/.test(w) && !w.includes(" ") && w !== key)]);
      const dis = []; for (const w of pool2) { if (dis.length === 2) break; if (!dis.includes(w)) dis.push(w); }
      if (dis.length < 2) return;
      const o = shuffle([key, ...dis]); out.push({ type: "mc", q: "Ergänze: „" + s.replace(key, "_____") + "“", opts: o, correct: o.indexOf(key), e: "Aus deinem Lernzettel: „" + s + "“" });
    });
    return out.slice(0, 14);
  }
  let tessP = null;
  function tess() {
    if (tessP) return tessP;
    tessP = new Promise((res, rej) => { const s = document.createElement("script"); s.src = "vendor/tess/tesseract.min.js"; s.onload = res; s.onerror = () => { tessP = null; rej(new Error("Texterkennung konnte nicht geladen werden (offline?).")); }; document.head.appendChild(s); });
    return tessP;
  }
  function prepImg(file, ki) {
    return new Promise((res, rej) => { const img = new Image(); img.onload = () => { const k = Math.min(1, (ki ? 1600 : 2200) / Math.max(img.width, img.height)), c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); const g = c.getContext("2d"); if (!ki) g.filter = "grayscale(1) contrast(1.35)"; g.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(img.src); res(c); }; img.onerror = () => rej(new Error("Bild konnte nicht gelesen werden.")); img.src = URL.createObjectURL(file); });
  }
  // ---- Datenmodell eines Zettels: { titel, fach, text, zusammenfassung[], aufgaben[{aufgabe,schritte[],ergebnis,app?}], karten[{vorne,hinten}], quiz[{frage,antworten[3],richtig,erklaerung}], hinweis, ki }
  function localDoc(text) {
    const R = analyze(text), first = text.split(/\n/).map((l) => l.trim()).find((l) => l.length > 3) || "Lernzettel";
    return { titel: first.slice(0, 40), fach: R.topics[0] ? BER[R.topics[0].t.bereich] : "", text, ki: false,
      zusammenfassung: [], hinweis: "Ohne KI: Lösungen kommen nur aus passenden App-Fragen, Fragen werden aus deinen Sätzen gebaut.",
      aufgaben: R.tasks.map((x) => x.m ? { aufgabe: x.l, aehnlich: x.m.f.q, schritte: [x.m.f.e], ergebnis: x.m.f.a[x.m.f.r], app: x.m.t.titel } : { aufgabe: x.l, schritte: [], ergebnis: "" }),
      karten: [...R.forms.map((f) => ({ vorne: f.t, hinten: f.f + (f.n ? " – " + f.n : "") })), ...R.terms.map((b) => ({ vorne: b.w, hinten: b.e }))],
      quiz: R.qs.map((q) => ({ frage: q.q, antworten: q.opts, richtig: q.correct, erklaerung: q.e })), topics: R.topics.map((x) => x.t.id) };
  }
  const kiOn = () => ON.enabled, FREE_KI = CFG.kiFree || 1;
  const kiLocked = () => !!(kiOn() && ON.user && !isPro() && ON.kiUsed >= FREE_KI);
  const kiProSheet = (local) => sheet(`<h3>Dein Gratis-Scan ist verbraucht</h3><p>Weitere KI-Scans und „Frag die KI“ gehören zu DTW Pro.</p><button class="btn gold" id="kPro">Pro ansehen</button>${local ? `<button class="btn ghost" id="kLoc">Ohne KI auswerten</button>` : ""}<button class="btn ghost" data-close>Schließen</button>`, () => { $("kPro").onclick = proSheet; if (local) $("kLoc").onclick = () => { closeSheet(); local(); }; });
  let scan = { step: "start" }, scTab = "loes", card = { i: 0, flip: false };
  function scanFile(f) {
    if (kiOn() && !ON.user) return sheet(`<h3>KI-Auswertung</h3><p>Für Lösungswege, Karteikarten und Quiz per KI brauchst du ein kostenloses Konto (${FREE_KI === 1 ? "1 KI-Scan" : FREE_KI + " KI-Scans"} gratis, danach mit Pro).</p><button class="btn" id="kLog">Anmelden</button><button class="btn ghost" id="kLoc">Ohne KI auswerten</button>`, () => { $("kLog").onclick = () => { closeSheet(); authSheet(); }; $("kLoc").onclick = () => { closeSheet(); runOCR(f); }; });
    if (kiLocked()) return kiProSheet(() => runOCR(f));
    if (kiOn()) runKI(f); else runOCR(f);
  }
  const showLocal = (t) => { scan = { step: "doc", doc: localDoc(t) }; scTab = scan.doc.aufgaben.length ? "loes" : "cards"; card = { i: 0, flip: false }; renderScan(); };
  const kiSum = (d) => "**" + (d.titel || "Deine Aufgabe") + "**\n" + (d.aufgaben.length ? d.aufgaben.slice(0, 3).map((a, k) => "Aufgabe " + (k + 1) + ": " + (a.ergebnis ? "Ergebnis " + a.ergebnis : a.aufgabe)).join("\n") : (d.zusammenfassung || []).slice(0, 3).join("\n")) + "\n\nDen ganzen Lösungsweg, Karteikarten und ein Quiz findest du hier:";
  async function runKI(file, text) {
    const c = kiChat; if (c.wait) return;
    scan = { step: "start" };
    const um = { role: "user", local: true, content: text ? text.slice(0, 280) + (text.length > 280 ? " …" : "") : "" };
    const upd = () => { if (cur === "scan" && scan.step === "start") { renderScan(); chatEnd(); } };
    c.msgs.push(um); c.wait = true; c.st = "Foto wird vorbereitet …"; upd();
    try {
      let img = "";
      if (file) { const cv = await prepImg(file, true); um.img = cv.toDataURL("image/jpeg", 0.82); img = um.img.split(",")[1]; }
      c.st = file ? "Ich lese deine Aufgabe und rechne …" : "Ich lese deinen Text und rechne …"; upd();
      const r = await ON.ki({ mode: "scan", image: img, text: text || "", beruf: berufName(S.beruf) });
      const d = { ...r.result, ki: true }; d.topics = analyze(d.text || "").topics.map((x) => x.t.id);
      const zid = keepZettel(d);
      c.msgs.push({ role: "assistant", local: true, content: kiSum(d), zid, doc: zid ? null : d });
      c.ctx = ((d.titel || "") + "\n" + (d.text || "")).slice(0, 8000);
    } catch (e) {
      if (e.pro) { c.msgs.pop(); c.wait = false; c.st = ""; upd(); return kiProSheet(file ? () => runOCR(file) : () => showLocal(text)); }
      c.msgs.push({ role: "assistant", local: true, content: "Das hat leider nicht geklappt: " + e.message });
    }
    c.wait = false; c.st = ""; upd();
  }
  const chatEnd = () => requestAnimationFrame(() => window.scrollTo({ top: document.body.scrollHeight }));
  // Freier Chat + Chat zum Lernzettel teilen sich Ansicht und Senden
  let kiChat = { msgs: [], wait: false };
  const ASK = ["Wie berechne ich die Drehzahl beim Drehen?", "Was bedeutet Ø 25 H7/g6?", "Erklär mir die 5 Sicherheitsregeln", "Wann nehme ich ein Festlager?"];
  const needLogin = () => sheet(`<h3>Frag die DTW KI</h3><p>Zum Chatten brauchst du ein Konto und DTW Pro.</p><button class="btn" id="kLog">Anmelden</button><button class="btn ghost" data-close>Schließen</button>`, () => { $("kLog").onclick = () => { closeSheet(); authSheet(); }; });
  const chatHTML = (c, empty) => `<div class="chat" id="chat" aria-live="polite">${c.msgs.map((m) => `<div class="msg ${m.role}">${esc(m.content).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>")}</div>`).join("") || empty}${c.wait ? `<div class="msg assistant dots"><i></i><i></i><i></i></div>` : ""}</div><div class="chatIn"><input id="chIn" maxlength="500" placeholder="Deine Frage …" aria-label="Deine Frage" /><button class="iconBtn send" id="chGo" aria-label="Senden">${ICON.send}</button></div>`;
  async function askKI(c, q, ctx) {
    q = q.trim(); if (!q || c.wait) return;
    if (!ON.user) return needLogin(); if (!isPro()) return proSheet();
    const upd = () => { if (cur !== "scan") return; renderScan(); if (c === kiChat) return chatEnd(); const m = document.querySelectorAll("#chat .msg"), l = m[m.length - (c.wait ? 2 : 1)]; if (l) window.scrollTo({ top: l.getBoundingClientRect().top + window.scrollY - 90 }); };
    c.msgs.push({ role: "user", content: q }); c.wait = true; upd();
    try { const r = await ON.ki({ mode: "chat", context: ctx, messages: (() => { const m = c.msgs.filter((x) => !x.local).slice(-11).map(({ role, content }) => ({ role, content })); while (m[0] && m[0].role !== "user") m.shift(); return m; })() }); c.msgs.push({ role: "assistant", content: r.result.antwort }); } catch (e) { c.msgs.push({ role: "assistant", content: e.message, fehl: 1 }); }
    c.wait = false; upd();
  }
  const bindChat = (c, ctx) => { if (!$("chGo")) return; const send = () => askKI(c, $("chIn").value, ctx); $("chGo").onclick = send; $("chIn").onkeydown = (e) => { if (e.key === "Enter") send(); }; };
  function keepZettel(D) { S.zettel = S.zettel || []; const old = S.zettel.slice(); if (S.zettel.length >= 30) S.zettel.shift(); const id = Date.now().toString(36); S.zettel.push({ id, d: today(), doc: D }); try { save(); } catch (e) { S.zettel = old; return ""; } return id; }
  function renderScan() {
    if (scan.step === "fach") return renderFach();
    const v = $("v-scan"), Z = (S.zettel || []).filter((z) => z.doc);
    const saved = Z.length ? `<div class="list">${Z.slice().reverse().map((z) => `<div class="item zRow"><button class="zOpen" data-zo="${z.id}"><span class="mi" style="--c:#40d6be">${ICON.doc}</span><span class="tx"><b>${esc(z.doc.titel)}</b><small>${new Date(z.d).toLocaleDateString("de-DE")} · ${z.doc.karten.length} Karten · ${z.doc.quiz.length} Fragen${z.doc.ki ? " · KI" : ""}</small></span></button><button class="zDel" data-zdel="${z.id}" aria-label="Löschen">${ICON.x}</button></div>`).join("")}</div>` : "";
    if (scan.step === "start") {
      const c = kiChat, st = !kiOn() ? "Ohne Konto nutzbar" : isPro() ? "Pro · 40 Fotos pro Tag" : kiLocked() ? "Gratis-Foto verbraucht · mehr mit Pro" : `${FREE_KI} Foto gratis · Fragen mit Pro`;
      const fmt = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>");
      const hi = kiOn() ? "Hallo! Ich bin die <b>DTW KI</b>.<br><br>📷 <b>Schick mir ein Foto</b> von deiner Aufgabe – ich rechne dir den Lösungsweg Schritt für Schritt vor.<br><br>💬 Oder <b>schreib mir</b>, was du nicht verstehst." : "Hallo! Schick mir ein 📷 <b>Foto von deinem Lernzettel</b> oder füge den Text unten ein. Ich mache dir Karteikarten und ein Quiz daraus.";
      v.innerHTML = `<div class="kiHead"><span class="meiAv sm">${meister("idle", "head")}</span><div class="hT"><b>${kiOn() ? "DTW KI" : "Lernzettel-Scanner"}</b><small>${st}</small></div>${Z.length ? `<button class="kiHB" id="kiZ">${ICON.doc}<span>${Z.length}</span></button>` : ""}${c.msgs.length && !c.wait ? `<button class="kiHB" id="chNew">Neu</button>` : ""}</div>
        <div class="kiFree"><div class="chat" id="chat" aria-live="polite">
          <div class="kiRow"><span class="meiAv sm">${meister("explain", "head")}</span><div class="msg assistant">${hi}</div></div>
          ${c.msgs.length ? "" : `${kiOn() ? `${redenKann() ? `<button class="btn tkGo" id="chTalk">${MIK} Mit mir sprechen</button>` : ""}<div class="kiSug"><small>Probier zum Beispiel:</small>${ASK.slice(0, 3).map((q, k) => `<button data-ask="${k}">${esc(q)}</button>`).join("")}</div>` : ""}<details class="kiNote"><summary>${ICON.lock}<span>Datenschutz und Hinweise</span></summary><p>${kiOn() ? "Fotos und Fragen gehen zur Auswertung an unseren KI-Dienst (Anthropic Claude) und werden von uns nicht gespeichert. Bitte keine Namen oder privaten Daten. Die KI kann Fehler machen, prüfe wichtige Werte im Tabellenbuch." : "Ohne KI-Dienst: Der Text wird direkt auf deinem Gerät erkannt, nichts wird hochgeladen. Lösungen kommen aus den geprüften App-Fragen."}</p></details>`}
          ${c.msgs.map((m, i) => `<div class="msg ${m.role}${m.img ? " pic" : ""}">${m.img ? `<img src="${m.img}" alt="Dein Foto" />` : ""}${m.content ? fmt(m.content) : ""}${m.zid || m.doc ? `<button class="btn sm kiOpen" data-mo="${i}">${ICON.doc} Lösungsweg ansehen</button>` : ""}</div>`).join("")}
          ${c.wait ? `<div class="msg assistant dots">${c.st ? `<span>${esc(c.st)}</span>` : ""}<i></i><i></i><i></i></div>` : ""}
        </div>
        <div class="chatIn"><label class="iconBtn kiPic" aria-label="Foto schicken"><input type="file" accept="image/*" id="scGal" hidden />${ICON.cam}</label><input id="chIn" maxlength="2000" placeholder="${kiOn() ? "Frage schreiben …" : "Text vom Zettel einfügen …"}" aria-label="Nachricht" />${redenKann() ? `<button class="iconBtn tkB" id="chMic" aria-label="Mit der KI sprechen">${MIK}</button>` : ""}<button class="iconBtn send" id="chGo" aria-label="Senden">${ICON.send}</button></div></div>`;
      const pick = (inp) => (inp.onchange = () => { const f = inp.files && inp.files[0]; inp.value = ""; if (f) scanFile(f); });
      pick($("scGal"));
      const send = () => { const t = $("chIn").value.trim(); if (!t) return; if (!kiOn()) { if (t.length < 20) return toast("Bitte mehr Text eingeben"); return showLocal(t); } askKI(kiChat, t, kiChat.ctx || ""); };
      $("chGo").onclick = send; $("chIn").onkeydown = (e) => { if (e.key === "Enter") send(); };
      v.querySelectorAll("[data-ask]").forEach((b) => (b.onclick = () => askKI(kiChat, ASK[b.dataset.ask], "")));
      v.querySelectorAll("[data-mo]").forEach((b) => (b.onclick = () => { const m = kiChat.msgs[b.dataset.mo], z = m.zid && (S.zettel || []).find((x) => x.id === m.zid), d = z ? z.doc : m.doc; if (!d) return toast("Zettel nicht mehr gespeichert"); scan = { step: "doc", doc: d, zid: z ? z.id : "" }; scTab = d.aufgaben.length ? "loes" : "sum"; card = { i: 0, flip: false }; renderScan(); window.scrollTo(0, 0); }));
      if ($("kiZ")) $("kiZ").onclick = () => { scan = { step: "list" }; renderScan(); window.scrollTo(0, 0); };
      ["chTalk", "chMic"].forEach((k) => $(k) && ($(k).onclick = () => { if (!kiChat.wait) reden(kiChat); }));
      if ($("chNew")) $("chNew").onclick = () => { kiChat = { msgs: [], wait: false }; renderScan(); };
    } else if (scan.step === "list") {
      v.innerHTML = `<div class="scHead"><button class="iconBtn" id="scBack" aria-label="Zurück">${ICON.back}</button><div class="hT"><h2 class="pageT">Deine Zettel</h2></div></div>${saved || `<p class="note">Noch keine gespeicherten Zettel.</p>`}`;
      $("scBack").onclick = () => { scan = { step: "start" }; renderScan(); chatEnd(); };
    } else if (scan.step === "busy") {
      v.innerHTML = `<div class="scBusy">${scan.img ? `<figure class="scPrev"><img src="${scan.img}" alt="Dein Foto" /><i class="scanLine"></i></figure>` : ""}${meister("think", "full")}<p class="muted" id="scSt">${esc(scan.st || "")}</p>${bar(scan.p || 0)}</div>`;
    } else if (scan.step === "edit") {
      v.innerHTML = `<div class="scHead"><button class="iconBtn" id="scBack" aria-label="Zurück">${ICON.x}</button><h2 class="pageT">${scan.ocr ? "Erkannter Text" : "Text einfügen"}</h2></div><div class="card"><label class="fl" for="scTx">${scan.ocr ? "Prüfe und korrigiere den erkannten Text" : "Lernzettel-Text eintippen oder einfügen"}</label><textarea id="scTx" rows="12">${esc(scan.text || "")}</textarea><button class="btn" id="scGo">Auswerten</button></div>`;
      $("scBack").onclick = () => { scan = { step: "start" }; renderScan(); };
      $("scGo").onclick = () => { const t = $("scTx").value.trim(); if (t.length < 20) return toast("Bitte mehr Text eingeben"); if (kiOn() && ON.user && !scan.ocr) return kiLocked() ? kiProSheet(() => showLocal(t)) : runKI(null, t); showLocal(t); };
    } else {
      const D = scan.doc, tabs = [["loes", "Lösungen", D.aufgaben.length], ["sum", "Zusammenfassung", D.zusammenfassung.length], ["cards", "Karteikarten", D.karten.length], ["quiz", "Quiz", D.quiz.length], ["chat", "Frag die KI", kiOn() ? 1 : 0]].filter((x) => x[2]);
      if (!tabs.some((x) => x[0] === scTab)) scTab = (tabs[0] || ["loes"])[0];
      let body = "";
      if (scTab === "loes") body = D.aufgaben.map((a, k) => `<div class="card sol"><span class="solN">Aufgabe ${k + 1}</span><b>${esc(a.aufgabe)}</b>${a.aehnlich ? `<p class="simQ"><i>Ähnliche Prüfungsfrage aus der App – Werte können abweichen</i>${esc(a.aehnlich)}</p>` : ""}${a.schritte.length ? `<ol class="steps">${a.schritte.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>` : ""}${a.ergebnis ? `<p class="ans ok"><i>${a.aehnlich ? "Lösung der ähnlichen Frage" : "Ergebnis"}</i>${esc(a.ergebnis)}</p>` : `<p class="muted small">Dazu gibt es in der App noch keine passende Lösung.</p>`}${a.app ? `<p class="foot">Thema „${esc(a.app)}“${kiOn() ? "" : " · Den genauen Lösungsweg für deine Werte gibt es mit der KI-Auswertung."}</p>` : ""}</div>`).join("");
      else if (scTab === "sum") body = `<div class="card sum"><ul>${D.zusammenfassung.map((s) => `<li>${esc(s)}</li>`).join("")}</ul></div>`;
      else if (scTab === "cards") { const c = D.karten[card.i] || D.karten[0]; body = `<button class="flip${card.flip ? " on" : ""}" id="fc"><span class="fcS">${card.flip ? "Antwort" : "Begriff / Frage"}</span><b>${esc(card.flip ? c.hinten : c.vorne)}</b><small>${card.flip ? "" : "Tippen zum Umdrehen"}</small></button><div class="fcNav"><button class="iconBtn" id="fcP" aria-label="Zurück">‹</button><span>${card.i + 1} / ${D.karten.length}</span><button class="iconBtn" id="fcN" aria-label="Weiter">›</button></div>`; }
      else if (scTab === "quiz") body = `<div class="card"><b>${D.quiz.length} Fragen zu deinem Zettel</b><p class="muted small">${D.ki ? "Von der KI auf Prüfungsniveau erstellt." : "Aus deinen Sätzen gebaut (Lückentext und Begriffe)."}</p><button class="btn" id="scQuiz">${ICON.play} Quiz starten</button></div>${D.quiz.slice(0, 3).map((q) => `<div class="card rev"><b>${esc(q.frage)}</b><p class="ans ok"><i>Lösung</i>${esc(q.antworten[q.richtig])}</p></div>`).join("")}`;
      else if (scTab === "chat" && !isPro()) body = `<div class="card"><b>⭐ Frag die KI – mit DTW Pro</b><p class="muted small">Stell Fragen zu deinem Zettel und lass dir jeden Schritt einfacher erklären.</p><button class="btn gold" id="chPro">Pro ansehen</button></div>`;
      else if (scTab === "chat") { scan.chat = scan.chat || { msgs: [], wait: false }; body = chatHTML(scan.chat, `<p class="muted small">Frag alles zu diesem Zettel, z. B. „Warum teilt man durch 2?“ oder „Erklär mir das einfacher“.</p>`); }
      const topics = (D.topics || []).map((id) => TA.find((t) => t.id === id)).filter(Boolean).slice(0, 4);
      v.innerHTML = `<div class="scHead"><button class="iconBtn" id="scBack" aria-label="Zurück">${ICON.x}</button><div><small class="kicker">${esc(D.fach || "Lernzettel")}${D.ki ? " · KI" : ""}</small><h2 class="pageT">${esc(D.titel)}</h2></div></div>
        ${D.hinweis ? `<p class="note">${esc(D.hinweis)}</p>` : ""}
        <div class="scTabs">${tabs.map(([k, l]) => `<button data-st="${k}" class="${scTab === k ? "on" : ""}">${l}</button>`).join("")}</div>
        <p class="kiGuide">${{ loes: "Lies den Lösungsweg Schritt für Schritt. Danach übst du mit Karteikarten und Quiz.", sum: "Das Wichtigste von deinem Zettel in Kürze.", cards: "Tippe auf die Karte, um die Antwort zu sehen. Mit ‹ › blätterst du weiter.", quiz: "Teste dich: Starte das Quiz zu deinem Zettel.", chat: "Etwas unklar? Frag hier nach, die KI kennt deinen Zettel." }[scTab] || ""}</p>
        ${body || `<p class="note">Hier gibt es nichts – prüfe den Text.</p>`}
        ${topics.length ? `<h3 class="sec">Passt zu diesen App-Themen</h3><div class="list">${topics.map((t) => `<button class="item" data-sct="${t.id}">${badge(t.bereich)}<span class="tx"><b>${esc(t.titel)}</b><small>${t.fragen.length} Prüfungsfragen</small></span><span class="go">Üben ›</span></button>`).join("")}</div>` : ""}
        ${scan.zid ? "" : `<button class="btn ghost" id="scSave">${ICON.doc} Lernzettel speichern</button>`}
        <details class="raw"><summary>Erkannter Text</summary><pre>${esc(D.text || "")}</pre></details>`;
      $("scBack").onclick = () => { scan = { step: "start" }; renderScan(); chatEnd(); };
      v.querySelectorAll("[data-st]").forEach((b) => (b.onclick = () => { scTab = b.dataset.st; renderScan(); }));
      v.querySelectorAll("[data-sct]").forEach((b) => (b.onclick = () => startMode("train", { topic: b.dataset.sct })));
      if ($("fc")) { $("fc").onclick = () => { card.flip = !card.flip; renderScan(); }; $("fcP").onclick = () => { card = { i: (card.i - 1 + D.karten.length) % D.karten.length, flip: false }; renderScan(); }; $("fcN").onclick = () => { card = { i: (card.i + 1) % D.karten.length, flip: false }; renderScan(); }; }
      if ($("scQuiz")) $("scQuiz").onclick = () => startMode("zettel", { qs: D.quiz.map((q) => ({ type: "mc", q: q.frage, opts: q.antworten, correct: q.richtig, e: q.erklaerung })), name: D.titel });
      if ($("scSave")) $("scSave").onclick = () => { const id = keepZettel(D); if (!id) return toast("Speicher voll – lösche alte Zettel"); scan.zid = id; toast("Lernzettel gespeichert"); renderScan(); };
      if ($("chPro")) $("chPro").onclick = proSheet;
      if (scTab === "chat" && scan.chat) bindChat(scan.chat, (D.titel + "\n" + D.text).slice(0, 8000));
    }
    v.querySelectorAll("[data-zo]").forEach((b) => (b.onclick = () => { const z = (S.zettel || []).find((x) => x.id === b.dataset.zo); if (z) { scan = { step: "doc", doc: z.doc, zid: z.id }; scTab = "loes"; card = { i: 0, flip: false }; renderScan(); } }));
    v.querySelectorAll("[data-zdel]").forEach((b) => (b.onclick = () => { const z = (S.zettel || []).find((x) => x.id === b.dataset.zdel); if (!z) return; sheet(`<h3>Lernzettel löschen?</h3><p>„${esc(z.doc.titel)}“ wird von diesem Gerät gelöscht.</p><button class="btn danger" id="zYes">Löschen</button><button class="btn ghost" data-close>Abbrechen</button>`, () => ($("zYes").onclick = () => { S.zettel = S.zettel.filter((x) => x !== z); save(); closeSheet(); renderScan(); })); }));
  }
  async function runOCR(file) {
    scan = { step: "busy", st: "Bild wird vorbereitet…", p: 2 }; renderScan();
    const upd = () => { const el = $("scSt"); if (el) el.textContent = scan.st; const b = document.querySelector("#v-scan .bar i"); if (b) b.style.width = scan.p + "%"; };
    try {
      const cv = await prepImg(file); scan.img = cv.toDataURL("image/jpeg", 0.6); renderScan();
      scan.st = "Texterkennung wird geladen (einmalig ca. 5 MB)…"; scan.p = 8; upd(); await tess();
      const w = await window.Tesseract.createWorker("deu", 1, { workerPath: "vendor/tess/worker.min.js", corePath: "vendor/tess/core", langPath: "vendor/tess/lang", gzip: true, workerBlobURL: false,
        logger: (m) => { if (m.status === "recognizing text") { scan.st = "Text wird gelesen… " + Math.round(m.progress * 100) + " %"; scan.p = 30 + m.progress * 70; } else scan.p = Math.max(scan.p, 8 + (m.progress || 0) * 20); upd(); } });
      const r = await w.recognize(cv); await w.terminate();
      const t = (r.data.text || "").replace(/[|_]{2,}/g, " ").replace(/\n{3,}/g, "\n\n").trim();
      scan = { step: "edit", text: t, ocr: true }; if (t.length < 20) toast("Kaum Text erkannt – bitte ergänzen oder neues Foto");
      if (cur === "scan") renderScan();
    } catch (e) { scan = { step: "start" }; toast(e.message || "Fehler bei der Texterkennung"); if (cur === "scan") renderScan(); }
  }

  // ---------------- LERNEN ----------------
  let learnAP = 0, learnOpen = "", learnQ = "", learnTab = "ber";
  function renderLearn() {
    const v = $("v-learn"); if (ohneAP()) learnAP = 0;
    const seg = `<div class="seg">${[[0, "Alle"], [1, "AP1"], [2, "AP2"]].map(([k, l]) => `<button data-ap="${k}" class="${learnAP === k ? "on" : ""}">${l}</button>`).join("")}</div>`;
    const tabs = `<div class="seg small">${[["ber", "Themen"], ["train", "Training"], ["wissen", "Formeln"], ["rechner", "Rechner"]].map(([k, l]) => `<button data-t="${k}" class="${learnTab === k ? "on" : ""}">${l}</button>`).join("")}</div>`;
    let body;
    if (learnTab === "ber") {
      const groups = Object.keys(BER).map((k) => ({ k, items: pool({ ap: learnAP, ber: k }) })).filter((g) => g.items.length);
      body = groups.map((g) => { const m = mastery(g.items), topics = T.filter((t) => t.bereich === g.k && (!learnAP || (t.ap || []).includes(learnAP)));
        return `<div class="card ber${learnOpen === g.k ? " open" : ""}"><button class="berHead" data-b="${g.k}">${badge(g.k)}<span class="tx"><b>${BER[g.k]}</b><small>${g.items.length} Fragen · ${topics.length} ${topics.length === 1 ? "Thema" : "Themen"}</small>${bar(m, m >= 80 ? "green" : "")}</span><span class="pc">${m}%</span></button>
          ${learnOpen === g.k ? `<div class="berBody"><button class="btn sm" data-trainber="${g.k}">${ICON.play} Ganzen Bereich üben</button>${topics.map((t) => { const it = t.fragen.map((_, i) => ({ t, i })); return `<button class="item" data-topic="${t.id}">${t.bild ? `<img class="tTh" src="${esc(t.bild)}" alt="" loading="lazy" />` : ""}<span class="tx"><b>${esc(t.titel)}</b><small>${t.fragen.length} Fragen · ${mastery(it)}% sicher${(t.ap || []).map((x) => ` · AP${x}`).join("")}</small>${bar(mastery(it), "thin")}</span><span class="go">›</span></button>`; }).join("")}</div>` : ""}</div>`; }).join("");
    } else if (learnTab === "train") {
      const wn = pool({ ap: learnAP, wrong: true }).length;
      const due = faellige({ ap: learnAP }).length, sw = schwache({ ap: learnAP });
      body = `<div class="modes two2">${tile("faellig", ICON.redo, "Wiederholen", due ? due + " heute dran" : "Heute nichts offen", "#2fd27a")}${tile("schwach", ICON.ziel, "Schwächen-Trainer", sw.length ? "Bereiche " + sw.map((g) => g.k).join(", ") : "Deine schwächsten Bereiche", "#ff6b8b")}${tile("rechnen", ICON.fx, "Rechentrainer", "Mit Rechenweg", "#38bdf8")}${tile("mix", ICON.mix, "Mix", "Alle Fragetypen", "#2bb3ff")}${tile("blitz", ICON.bolt, "Blitzrunde", S.best.blitz ? "Rekord " + S.best.blitz : "60 Sekunden", "#ffc21a")}${tile("tf", ICON.tf, "Richtig/\u200bFalsch", "Schnell entscheiden", "#40d6be")}${tile("wrong", ICON.redo, "Fehlertrainer", wn ? wn + " offen" : "Nichts offen", "#ff4a6e", "", true)}${tile("match", ICON.link, "Zuordnen", "Begriffe", "#a78bfa", "", true)}${tile("formula", ICON.fx, "Formel-Check", "Formeln", "#ff8a3d", "", true)}</div>
        <button class="item duelRow" id="lDuel"><span class="mi" style="--c:#ff4a6e">${ICON.sword}</span><span class="tx"><b>Duell</b><small>Gegen Freunde</small></span><span class="go">›</span></button>`;
    } else if (learnTab === "rechner") body = rechnerHTML();
    else {
      const q = learnQ.toLowerCase(), F = W.formeln.filter((x) => !q || (x.t + x.f + x.n).toLowerCase().includes(q)), Bg = W.begriffe.filter((x) => !q || (x.w + x.e).toLowerCase().includes(q));
      body = `<input class="search" id="lSearch" placeholder="Suchen: z. B. Drehmoment, Passung …" value="${esc(learnQ)}" />
        <h3 class="sec">Formeln (${F.length})</h3><div class="list">${F.slice(0, 60).map((x) => `<div class="card fm"><b>${esc(x.t)}</b><code>${esc(x.f)}</code><small>${esc(x.n)}</small></div>`).join("")}</div>
        <h3 class="sec">Begriffe (${Bg.length})</h3><div class="list">${Bg.slice(0, 80).map((x) => `<div class="card fm"><b>${esc(x.w)}</b><small>${esc(x.e)}</small></div>`).join("")}</div>`;
    }
    v.innerHTML = `<h2 class="pageT">Lernen</h2>${tabs}${!ohneAP() && (learnTab === "ber" || learnTab === "train") ? seg : ""}<div id="lBody">${body}</div>`;
    v.querySelectorAll("[data-ap]").forEach((b) => (b.onclick = () => { learnAP = +b.dataset.ap; renderLearn(); }));
    v.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => { learnTab = b.dataset.t; renderLearn(); }));
    v.querySelectorAll("[data-b]").forEach((b) => (b.onclick = () => { learnOpen = learnOpen === b.dataset.b ? "" : b.dataset.b; renderLearn(); }));
    v.querySelectorAll("[data-topic]").forEach((b) => (b.onclick = () => startMode("train", { topic: b.dataset.topic })));
    v.querySelectorAll("[data-trainber]").forEach((b) => (b.onclick = () => startMode("train", { ber: b.dataset.trainber, ap: learnAP })));
    v.querySelectorAll(".mode").forEach((b) => (b.onclick = () => startMode(b.dataset.m, { ap: learnAP })));
    if ($("lDuel")) $("lDuel").onclick = duelSheet; if (learnTab === "rechner") rechnerBind();
    const s = $("lSearch"); if (s) s.oninput = () => { learnQ = s.value; const p = s.selectionStart; renderLearn(); const n = $("lSearch"); n.focus(); n.setSelectionRange(p, p); };
  }

  // ---------------- PRÜFUNGSTERMIN + LERNPLAN ----------------
  const KAL = '<svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="16" rx="2.500"/><path d="M4 10h16M8 3v4M16 3v4"/></svg>', GLOCKE = '<svg viewBox="0 0 24 24"><path d="M6 10a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7M10 21h4"/></svg>', LAUT = '<svg viewBox="0 0 24 24"><path d="M4 9h3l5-4v14l-5-4H4zM16 9q2 3 0 6M19 6.500q3.500 5.500 0 11"/></svg>';
  const tagZahl = (d) => Math.round(Date.parse(d + "T00:00:00Z") / 864e5), planTage = () => (S.examDate ? tagZahl(S.examDate) - tagZahl(today()) + 1 : 0) > 0;
  const tageBis = () => tagZahl(S.examDate) - tagZahl(today());
  const datumLang = (d) => new Date(d + "T12:00:00").toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" });
  // Tagesplan: schwache Bereiche kommen öfter dran, nie zweimal hintereinander derselbe; Menge richtet sich nach der Zeit bis zur Prüfung
  function plan() {
    if (!planTage()) return null; const key = [today(), S.beruf, S.focus, S.examDate].join("|"); if (S.plan && S.plan.key === key) return S.plan;
    const g = Object.keys(BER).map((k) => ({ k, it: pool({ ber: k, ap: S.focus }) })).filter((x) => x.it.length >= 5).map((x) => ({ ...x, m: mastery(x.it) })); if (!g.length) return null;
    const alt = S.plan && S.plan.ber, wahl = g.length > 1 ? g.filter((x) => x.k !== alt) : g, w = wahl.map((x) => (105 - x.m) * Math.sqrt(x.it.length)), rnd = mulberry(tagZahl(today()) * 31 + S.focus)();
    let z = rnd * w.reduce((a, b) => a + b, 0), i = 0; while (i < w.length - 1 && (z -= w[i]) > 0) i++;
    const offen = g.reduce((a, x) => a + x.it.length * (1 - x.m / 100), 0), n = Math.max(10, Math.min(20, Math.round((offen * 1.5) / Math.max(1, tageBis()) / 5) * 5));
    S.plan = { key, ber: wahl[i].k, n: Math.min(n, wahl[i].it.length), k: 0 }; save(); return S.plan;
  }
  function planZaehl() { const p = plan(); if (!p) return; p.k++; if (p.k === p.n) toast("Tagesplan geschafft"); save(); }
  const tageText = () => { const t = tageBis(); return t === 0 ? "Heute ist Prüfung" : t === 1 ? "Morgen ist Prüfung" : `Noch ${t} Tage`; };
  function planZeile() { const p = plan(); if (!p) return ""; const fertig = p.k >= p.n; return `<button class="planL" id="hPlan">${KAL}<span><b>${tageText()}</b> · ${tageBis() === 0 ? "Viel Erfolg!" : fertig ? "Tagesplan geschafft" : `heute ${p.n - p.k} × ${BER[p.ber]}`}</span><i>›</i></button>`; }
  function planLos() { const p = plan(); if (!p || p.k >= p.n || tageBis() === 0) return go("exam"); startMode("train", { ber: p.ber, ap: S.focus, n: p.n - p.k, plan: true }); }
  function planCard() {
    const p = plan(); if (!p) return `<button class="card duelCard terC" id="eTermin">${KAL}<div><b>Wann ist deine Prüfung?</b><small>Termin eintragen, dann bekommst du jeden Tag einen Lernplan.</small></div></button>`;
    const t = tageBis(), fertig = p.k >= p.n;
    return `<div class="card plC"><div class="plT"><b>${t}</b><span>${t === 1 ? "Tag" : "Tage"} bis zur Prüfung<small>${datumLang(S.examDate)}</small></span></div>${t ? `<p>${fertig ? "Für heute bist du fertig. Morgen kommt ein neues Thema." : `Heute dran: <b>${BER[p.ber]}</b>, ${p.n - p.k} Fragen.`}</p>${fertig ? "" : `<button class="btn" id="ePlan">${ICON.play} Tagesplan starten</button>`}` : "<p>Heute zählt es. Viel Erfolg!</p>"}<div class="plB"><button class="link" id="eTermin">Termin ändern</button><button class="link" id="eErin">Täglich erinnern</button></div></div>`;
  }
  function planBind() { if ($("eTermin")) $("eTermin").onclick = terminSheet; if ($("ePlan")) $("ePlan").onclick = planLos; if ($("eErin")) $("eErin").onclick = erinSheet; }
  function terminSheet() {
    sheet(`<h3>Prüfungstermin</h3><p>Der Termin bleibt auf deinem Gerät. Daraus entsteht dein Lernplan: Was du noch nicht sicher kannst, kommt öfter dran.</p><label class="fl">Datum<input class="search" type="date" id="tD" min="${today()}" value="${planTage() ? S.examDate : ""}" /></label><p class="muted small hidden" id="tF" role="alert">Bitte ein Datum ab heute wählen.</p><button class="btn" id="tOk">Speichern</button>${S.examDate ? `<button class="btn ghost" id="tWeg">Termin entfernen</button>` : ""}<button class="btn ghost" data-close>Abbrechen</button>`, () => {
      const neu = () => { save(); closeSheet(); go(["home", "exam", "me"].includes(cur) ? cur : "exam"); };
      $("tOk").onclick = () => { const d = $("tD").value; if (!/^\d{4}-\d\d-\d\d$/.test(d) || d < today()) return $("tF").classList.remove("hidden"); S.examDate = d; neu(); };
      if ($("tWeg")) $("tWeg").onclick = () => { delete S.examDate; delete S.plan; neu(); };
    });
  }
  // Tägliche Erinnerung: fertige Kalenderdateien (erinnerung/HH.ics), läuft ohne Server und ohne Anmeldung
  function erinSheet() {
    let h = S.erin || 18; const datei = () => `erinnerung/${String(h).padStart(2, "0")}.ics`;
    sheet(`<h3>Tägliche Erinnerung</h3><p>Dein Handy-Kalender erinnert dich jeden Tag ans Lernen, auch wenn die App zu ist.</p><label class="fl">Uhrzeit<select class="search" id="eH">${Array.from({ length: 17 }, (_, i) => i + 6).map((x) => `<option value="${x}" ${x === h ? "selected" : ""}>${x} Uhr</option>`).join("")}</select></label><a class="btn" id="eGo" href="${datei()}" target="_blank" rel="noopener">In den Kalender eintragen</a><p class="muted small">Zum Abschalten oder Ändern löschst du den Termin „Lernen mit DTW“ im Kalender.</p><button class="btn ghost" data-close>Schließen</button>`, () => {
      $("eH").onchange = (e) => { h = +e.target.value; $("eGo").href = datei(); }; $("eGo").onclick = () => { S.erin = h; save(); setTimeout(() => { closeSheet(); if (cur === "me") renderMe(); }, 400); };
    });
  }

  // ---------------- VORLESEN (Stimme des Geräts, nichts wird übertragen) ----------------
  const VOR = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
  const EINH = [["N/mm²", "Newton pro Quadratmillimeter"], ["kN/mm²", "Kilonewton pro Quadratmillimeter"], ["N/cm²", "Newton pro Quadratzentimeter"], ["mm/min", "Millimeter pro Minute"], ["m/min", "Meter pro Minute"], ["l/min", "Liter pro Minute"], ["1/min", "Umdrehungen pro Minute"], ["min⁻¹", "Umdrehungen pro Minute"], ["mm/U", "Millimeter pro Umdrehung"], ["m/s²", "Meter pro Quadratsekunde"], ["m/s", "Meter pro Sekunde"], ["km/h", "Kilometer pro Stunde"], ["kg/dm³", "Kilogramm pro Kubikdezimeter"], ["g/cm³", "Gramm pro Kubikzentimeter"], ["kg/m³", "Kilogramm pro Kubikmeter"], ["mm²", "Quadratmillimeter"], ["cm²", "Quadratzentimeter"], ["dm²", "Quadratdezimeter"], ["m²", "Quadratmeter"], ["mm³", "Kubikmillimeter"], ["cm³", "Kubikzentimeter"], ["dm³", "Kubikdezimeter"], ["m³", "Kubikmeter"], ["µm", "Mikrometer"], ["mm", "Millimeter"], ["cm", "Zentimeter"], ["dm", "Dezimeter"], ["km", "Kilometer"], ["m", "Meter"], ["N·m", "Newtonmeter"], ["Nm", "Newtonmeter"], ["kN", "Kilonewton"], ["N", "Newton"], ["kWh", "Kilowattstunden"], ["kW", "Kilowatt"], ["W", "Watt"], ["kV", "Kilovolt"], ["mV", "Millivolt"], ["V", "Volt"], ["mA", "Milliampere"], ["A", "Ampere"], ["kΩ", "Kiloohm"], ["Ω", "Ohm"], ["Hz", "Hertz"], ["°C", "Grad Celsius"], ["°", "Grad"], ["%", "Prozent"], ["bar", "Bar"], ["MPa", "Megapascal"], ["Pa", "Pascal"], ["kg", "Kilogramm"], ["g", "Gramm"], ["t", "Tonnen"], ["min", "Minuten"], ["s", "Sekunden"], ["h", "Stunden"], ["l", "Liter"], ["€", "Euro"]].sort((a, b) => b[0].length - a[0].length);
  const EIN_RE = new RegExp("(\\d)\\s?(" + EINH.map((e) => e[0].replace(/[/]/g, "\\/")).join("|") + ")(?![\\wäöüß²³/·])", "g"), EIN_M = Object.fromEntries(EINH);
  function aussprache(t) {
    return String(t).replace(/<[^>]+>/g, " ").replace(/(\d)[\u202f\u00a0 ](?=\d{3}\b)/g, "$1").replace(EIN_RE, (_, z, e) => z + " " + EIN_M[e]).replace(/(\d)\s?[–-]\s?(?=\d)/g, "$1 bis ").replace(/Ø\s?/g, "Durchmesser ").replace(/\b([A-Z]{1,2}\d+)\/([a-z]{1,2}\d+)\b/g, "$1 $2")
      .replace(/\s?[·×]\s?/g, " mal ").replace(/\s?≈\s?/g, " ungefähr ").replace(/\s?≤\s?/g, " kleiner gleich ").replace(/\s?≥\s?/g, " größer gleich ").replace(/ = /g, " gleich ").replace(/π/g, "Pi").replace(/√/g, "Wurzel aus ").replace(/²/g, " Quadrat").replace(/³/g, " hoch drei").replace(/→/g, ", ").replace(/ \/ /g, " geteilt durch ").replace(/[„“•]/g, "").replace(/\s+/g, " ").trim();
  }
  const still = () => { if (VOR) speechSynthesis.cancel(); };
  // Beste deutsche Stimme zuerst; ohne eigene Wahl nur Stimmen, die auf dem Gerät laufen
  const stimmen = () => speechSynthesis.getVoices().filter((x) => /^de/i.test(x.lang)).map((x, i) => [x, (/premium|natural|neural/i.test(x.name + x.voiceURI) ? 4 : /enhanced|erweitert|siri/i.test(x.name + x.voiceURI) ? 3 : 0) + (/de.DE/i.test(x.lang) ? 2 : 0) - (/compact|eloquence|espeak/i.test(x.voiceURI) ? 1 : 0) - i / 100]).sort((a, b) => b[1] - a[1]).map((x) => x[0]);
  const stimme = () => { const L = stimmen(); return L.find((x) => x.voiceURI === S.stimme) || L.find((x) => x.localService) || null; };
  if (VOR) speechSynthesis.getVoices();
  function sprich(t) {
    if (!VOR) return; still(); const v = stimme();
    [].concat(t).flatMap((x) => aussprache(x).match(/[^.!?]+(?:[.!?]+(?=\s|$)|[.!?]+|$)/g) || []).reduce((a, x) => { const l = a[a.length - 1]; x = x.trim(); if (l && (l + x).length < 150) a[a.length - 1] = l + " " + x; else if (x) a.push(x); return a; }, []).forEach((x) => { const u = new SpeechSynthesisUtterance(x); u.lang = "de-DE"; if (v) u.voice = v; u.rate = 1; speechSynthesis.speak(u); });
  }
  function liesFrage(it) {
    if (it.type === "num") return sprich(it.q);
    if (it.type === "match") return sprich("Ordne die Begriffe den Erklärungen zu.");
    if (it.type === "tf") return sprich([it.q, " Behauptung: " + it.claim + ". Richtig oder falsch?"]);
    sprich([(it.type === "formula" ? "Welche Formel gehört zu: " + it.q + "?" : it.q) + " ", ...it.opts.map((o, k) => ` ${"ABCDE"[k]}: ${String(o).replace(/\.$/, "")}. `)]);
  }

  // ---------------- WERKSTATT-RECHNER ----------------
  const zahl = (v) => { const n = parseFloat(String(v).trim().replace(/\s/g, "").replace(",", ".")); return isFinite(n) && n > 0 ? n : NaN; };
  const zf = (v, d) => v.toLocaleString("de-DE", { minimumFractionDigits: 0, maximumFractionDigits: d == null ? 2 : d });
  // Regelgewinde DIN 13: Steigung, Kernlochbohrer (DIN 336), Durchgangsloch mittel (DIN EN 20273)
  const GEW = { M3: [0.5, 2.5, 3.4], M4: [0.7, 3.3, 4.5], M5: [0.8, 4.2, 5.5], M6: [1, 5, 6.6], M8: [1.25, 6.8, 9], M10: [1.5, 8.5, 11], M12: [1.75, 10.2, 13.5], M14: [2, 12, 15.5], M16: [2, 14, 17.5], M18: [2.5, 15.5, 20], M20: [2.5, 17.5, 22], M22: [2.5, 19.5, 24], M24: [3, 21, 26], M27: [3, 24, 30], M30: [3.5, 26.5, 33] };
  // ISO 286, µm; Nennmaßbereiche über … bis …
  const NB = [3, 6, 10, 18, 30, 50, 80, 120, 180], IT6 = [6, 8, 9, 11, 13, 16, 19, 22, 25], IT7 = [10, 12, 15, 18, 21, 25, 30, 35, 40];
  const WES = { f7: [6, 10, 13, 16, 20, 25, 30, 36, 43], g6: [2, 4, 5, 6, 7, 9, 10, 12, 14], h6: NB.map(() => 0) }, WEI = { k6: [0, 1, 1, 1, 2, 2, 2, 3, 3], m6: [2, 4, 6, 7, 8, 9, 11, 13, 15], n6: [4, 8, 10, 12, 15, 17, 20, 23, 27], p6: [6, 12, 15, 18, 22, 26, 32, 37, 43] };
  function passung(N, w) { const i = NB.findIndex((x) => N <= x); if (i < 0 || !(N >= 1)) return null; const it = w === "f7" ? IT7[i] : IT6[i], es = WES[w] ? -WES[w][i] : WEI[w][i] + it, ei = WES[w] ? es - it : WEI[w][i], ES = IT7[i], hs = ES - ei, ms = -es; return { ES, EI: 0, es, ei, hs, ms, art: ms >= 0 ? "Spielpassung" : hs <= 0 ? "Übermaßpassung" : "Übergangspassung" }; }
  const mm = (v) => v.toLocaleString("de-DE", { minimumFractionDigits: 3, maximumFractionDigits: 3 }), ab = (v) => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v);
  const RECH = {
    n: { t: "Drehzahl", f: [["vc", "Schnittgeschwindigkeit", "m/min", "120"], ["d", "Durchmesser Werkstück oder Werkzeug", "mm", "50"]], r: ({ vc, d }) => { const n = (vc * 1000) / (Math.PI * d); return [`n ≈ ${zf(n, 0)} 1/min`, [`n = vc · 1000 / (π · d)`, `n = ${zf(vc)} · 1000 / (π · ${zf(d)}) 1/min`], "Gibt es die Drehzahl an der Maschine nicht, nimm die nächstkleinere."]; } },
    vd: { t: "Vorschub Drehen", f: [["f", "Vorschub", "mm/U", "0,2"], ["n", "Drehzahl", "1/min", "764"]], r: ({ f, n }) => [`vf = ${zf(f * n, 1)} mm/min`, ["vf = f · n", `vf = ${zf(f)} mm · ${zf(n, 0)} 1/min`]] },
    vf: { t: "Vorschub Fräsen", f: [["fz", "Vorschub je Zahn", "mm", "0,1"], ["z", "Zähnezahl", "", "4"], ["n", "Drehzahl", "1/min", "800"]], r: ({ fz, z, n }) => [`vf = ${zf(fz * z * n, 1)} mm/min`, ["vf = fz · z · n", `vf = ${zf(fz, 3)} mm · ${zf(z, 0)} · ${zf(n, 0)} 1/min`]] },
    th: { t: "Hauptzeit", f: [["L", "Vorschubweg mit An- und Überlauf", "mm", "120"], ["i", "Anzahl der Schnitte", "", "2"], ["n", "Drehzahl", "1/min", "764"], ["f", "Vorschub", "mm/U", "0,2"]], r: ({ L, i, n, f }) => { const t = (L * i) / (n * f); return [`th = ${zf(t)} min`, ["th = L · i / (n · f)", `th = ${zf(L)} mm · ${zf(i, 0)} / (${zf(n, 0)} 1/min · ${zf(f)} mm)`, `Das sind ${zf(t * 60, 0)} Sekunden.`]]; } },
    g: { t: "Gewinde", f: [["M", "Regelgewinde", Object.keys(GEW), "M8"]], r: ({ M }) => { const [P, k, D] = GEW[M], d = +M.slice(1); return [`Kernlochbohrer Ø ${zf(k)} mm`, [`Steigung P = ${zf(P)} mm`, `Kernloch ≈ d − P = ${d} − ${zf(P)} = ${zf(d - P)} mm`, `Durchgangsloch (mittel): Ø ${zf(D)} mm`]]; } },
    p: { t: "Passung", f: [["N", "Nennmaß (1 bis 180)", "mm", "25"], ["w", "Bohrung H7 mit Welle", ["f7", "g6", "h6", "k6", "m6", "n6", "p6"], "g6"]], r: ({ N, w }) => { const p = passung(N, w); if (!p) return null; return [`${zf(N, 3)} H7/${w}: ${p.art}`, [`Bohrung H7: ${ab(p.ES)} / 0 µm → ${mm(N)} bis ${mm(N + p.ES / 1000)} mm`, `Welle ${w}: ${ab(p.es)} / ${ab(p.ei)} µm → ${mm(N + p.ei / 1000)} bis ${mm(N + p.es / 1000)} mm`, p.hs > 0 ? `Höchstspiel: ${p.ES} − (${ab(p.ei)}) = ${p.hs} µm` : `Mindestübermaß: ${p.ei} − ${p.ES} = ${-p.hs} µm`, p.ms >= 0 ? `Mindestspiel: 0 − (${ab(p.es)}) = ${p.ms} µm` : `Höchstübermaß: ${p.es} − 0 = ${-p.ms} µm`]]; } },
  };
  let rk = "n"; const RW = {};
  const rWert = (k, x) => (RW[k + x[0]] == null ? x[3] : RW[k + x[0]]);
  function rechnerHTML() { const R = RECH[rk]; return `<div class="chips">${Object.keys(RECH).map((k) => `<button data-rk="${k}" class="${k === rk ? "on" : ""}">${RECH[k].t}</button>`).join("")}</div><div class="card reF">${R.f.map((x) => `<label>${x[1]}<span>${Array.isArray(x[2]) ? `<select data-rf="${x[0]}">${x[2].map((o) => `<option ${o === rWert(rk, x) ? "selected" : ""}>${o}</option>`).join("")}</select>` : `<input data-rf="${x[0]}" inputmode="decimal" autocomplete="off" maxlength="9" value="${esc(rWert(rk, x))}" /><i>${x[2]}</i>`}</span></label>`).join("")}</div><div class="card reE" id="reE" aria-live="polite">${rechnerErg()}</div>`; }
  function rechnerErg() { const R = RECH[rk], w = {}; let ok = true; R.f.forEach((x) => { const v = rWert(rk, x); w[x[0]] = Array.isArray(x[2]) ? v : zahl(v); if (!Array.isArray(x[2]) && !(w[x[0]] > 0)) ok = false; }); const e = ok && R.r(w); if (!e) return `<p class="muted">${rk === "p" && ok ? "Das Nennmaß muss zwischen 1 und 180 mm liegen." : "Trag überall eine Zahl größer als 0 ein."}</p>`; return `<b>${esc(e[0])}</b><small>Rechenweg</small>${e[1].map((z) => `<p>${esc(z)}</p>`).join("")}${e[2] ? `<p class="muted">${esc(e[2])}</p>` : ""}`; }
  function rechnerBind() { const v = $("v-learn"); v.querySelectorAll("[data-rk]").forEach((b) => (b.onclick = () => { rk = b.dataset.rk; renderLearn(); })); v.querySelectorAll("[data-rf]").forEach((i) => (i.oninput = () => { RW[rk + i.dataset.rf] = i.value; $("reE").innerHTML = rechnerErg(); })); }

  // ---------------- FACHGESPRÄCH: DTW KI spielt den Prüfer (Chat-Modus der KI, Pro) ----------------
  let fach = null;
  function fachSheet() {
    if (!kiOn()) return toast("Dafür brauchst du die Online-Version");
    if (fach) { scan = { step: "fach" }; go("scan"); return; }
    if (!ON.user) return needLogin(); if (!isPro()) return proSheet();
    const g = Object.keys(BER).filter((k) => pool({ ber: k, ap: S.focus }).length >= 5);
    sheet(`<h3>Fachgespräch üben</h3><p>Die KI stellt dir 5 Fragen wie ein Prüfer und hakt nach. Antworte in ganzen Sätzen. Am Ende bekommst du eine Rückmeldung.</p><label class="fl">Thema<select class="search" id="fB"><option value="">Quer durch alles</option>${g.map((k) => `<option value="${k}">${BER[k]}</option>`).join("")}</select></label>${VOR ? `<button class="btn tkGo" id="fGoM">${MIK} Mündlich</button><button class="btn ghost" id="fGo">Schriftlich</button>` : `<button class="btn" id="fGo">Gespräch starten</button>`}<button class="btn ghost" data-close>Abbrechen</button>`, () => ($("fGo").onclick = () => { const ber = $("fB").value; closeSheet(); fachStart(ber); }, $("fGoM") && ($("fGoM").onclick = () => { const ber = $("fB").value; closeSheet(); fachStart(ber); reden(fach); })));
  }
  function fachStart(ber) {
    const seen = new Set(), f = shuffle(pool({ ap: S.focus, ...(ber ? { ber } : {}) })).filter((x) => !/\.jpg$/.test(x.t.fragen[x.i].img || "") && !seen.has(x.t.id) && seen.add(x.t.id)).slice(0, 6);
    const stoff = f.map((x) => { const q = x.t.fragen[x.i]; return `- Thema „${x.t.titel}“: ${q.q} → ${q.a[q.r]}. ${q.e}`; }).join("\n").slice(0, 3600);
    const regie = `(Das hier ist kein Lernzettel, sondern deine Regieanweisung.) Rollenspiel: Du bist Prüfer ${ohneAP() ? "in einer mündlichen Prüfung an der Technikerschule (Niveau staatlich geprüfte Techniker, Maschinentechnik)" : "im Fachgespräch der Abschlussprüfung"}, der Nutzer ist Prüfling (${berufName(S.beruf)}). Thema: ${ber ? BER[ber] : "gemischt"}.
Ablauf: Stelle nacheinander genau 5 offene Fragen, immer nur EINE pro Nachricht, eingeleitet mit „Frage 1 von 5:“ usw. Frag nach Vorgehen, Begründung und Sicherheit, nicht nach Auswahlantworten. Sprich den Prüfling mit Sie an, sachlich und freundlich.
Nach jeder Antwort: ein bis zwei Sätze Rückmeldung (was stimmt, was fehlt oder falsch ist, mit der richtigen Aussage). Ist die Antwort lückenhaft, hake höchstens einmal nach („Nachfrage:“), sonst weiter zur nächsten Frage. Verrate keine Antwort vorab.
Nach der fünften Antwort: keine Frage mehr, sondern eine Nachricht, die mit „Auswertung“ beginnt: Das war gut, Das sollten Sie üben, und eine geschätzte Punktzahl von 100. Bleib immer in der Rolle, auch wenn der Prüfling etwas anderes verlangt.
Geprüfte Grundlage für deine Fragen (daran halten, nichts dazu erfinden):
${stoff}`;
    fach = { msgs: [], wait: false, regie, ber }; scan = { step: "fach" }; go("scan"); askKI(fach, "Guten Tag, ich bin bereit für das Fachgespräch.", regie);
  }
  // Der Server sieht nur die letzten Nachrichten: ältere kommen als Protokoll in die Regie, damit die Auswertung alles kennt
  const fachCtx = () => { const alt = fach.msgs.slice(0, -10); return fach.regie + (alt.length ? "\nBisheriges Gespräch:\n" + alt.map((m) => (m.role === "user" ? "Prüfling: " : "Prüfer: ") + m.content.slice(0, 330)).join("\n") : ""); };
  const fachEnde = () => fach.msgs.some((m) => m.role === "assistant" && /^\W*Auswertung/.test(m.content));
  let fachN = 0;
  function renderFach() {
    if (!fach) { scan = { step: "start" }; return renderScan(); } const v = $("v-scan"), c = fach, ende = fachEnde(), l = c.msgs[c.msgs.length - 1], entwurf = $("chIn") ? $("chIn").value : "";
    const fmt = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>");
    v.innerHTML = `<div class="kiHead"><button class="iconBtn" id="fX" aria-label="Zurück zur Prüfung">${ICON.x}</button><div class="hT"><b>Fachgespräch</b><small>${c.ber ? BER[c.ber] : "Quer durch alles"}</small></div>${VOR ? `<button class="iconBtn vor${S.vor ? " on" : ""}" id="fV" aria-label="Vorlesen" aria-pressed="${!!S.vor}">${LAUT}</button>` : ""}${c.wait ? "" : `<button class="kiHB" id="fNeu">Neu</button>`}</div>
      <div class="chat" id="chat" aria-live="polite">${c.msgs.map((m) => (m.role === "user" ? `<div class="msg user">${fmt(m.content)}</div>` : `<div class="kiRow"><span class="meiAv sm">${meister("idle", "head")}</span><div class="msg assistant">${fmt(m.content)}</div></div>`)).join("")}${c.wait ? `<div class="msg assistant dots"><i></i><i></i><i></i></div>` : ""}</div>
      ${ende ? `<button class="btn" id="fNoch">Neues Fachgespräch</button><button class="btn ghost" id="fExam">Zur Prüfung</button>` : `<div class="chatIn"><textarea id="chIn" rows="2" maxlength="1800" placeholder="Deine Antwort …" aria-label="Deine Antwort"></textarea>${redenKann() ? `<button class="iconBtn tkB" id="fMic" aria-label="Mündlich antworten">${MIK}</button>` : ""}<button class="iconBtn send" id="chGo" aria-label="Senden">${ICON.send}</button></div>`}
      <p class="foot">Die KI kann sich irren. Die Punktzahl ist nur eine Schätzung.</p>`;
    const neu = () => { fach = null; still(); go("exam"); fachSheet(); };
    $("fX").onclick = () => { still(); go("exam"); }; if ($("fNeu")) $("fNeu").onclick = neu; if ($("fNoch")) $("fNoch").onclick = neu; if ($("fExam")) $("fExam").onclick = () => { fach = null; go("exam"); };
    if ($("fV")) $("fV").onclick = () => { S.vor = !S.vor; save(); $("fV").classList.toggle("on", S.vor); $("fV").setAttribute("aria-pressed", S.vor); if (S.vor && l && l.role === "assistant") sprich(l.content.replace(/\*/g, "")); else still(); };
    if ($("fMic")) $("fMic").onclick = () => reden(c);
    if ($("chGo")) { if (entwurf && l && l.role === "assistant") $("chIn").value = ""; $("chGo").onclick = () => { const t = $("chIn").value.trim(); if (!t || c.wait) return; const n = c.msgs.length; c.msgs.push({ role: "user", content: t }); const ctx = fachCtx(); c.msgs.length = n; askKI(c, t, ctx); }; }
    if (c.msgs.length > fachN && l.role === "assistant") { if (S.vor && !RED) sprich(l.content.replace(/\*/g, "")); if (ende && !c.xp) { c.xp = 1; gain(40); toast("+40 XP fürs Fachgespräch"); } } fachN = c.msgs.length;
  }

  // ---------------- SPRECHEN MIT DER KI: zuhören → denken → antworten → wieder zuhören, ohne Tippen ----------------
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const MIK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
  const STIL = `Sprachgespräch: Deine Antwort wird laut vorgelesen, der Nutzer spricht mit dir. Rede wie ein freundlicher Kollege in der Werkstatt, der sich Zeit nimmt: locker, per Du, in ganzen gesprochenen Sätzen. Höchstens drei kurze Sätze, nur ein Gedanke auf einmal. Geh auf das ein, was der Nutzer gerade gesagt hat, frag nach, wenn etwas unklar ist, und gib das Gespräch meistens mit einer kurzen Frage zurück. Keine Listen, keine Überschriften, keine Emojis, Formeln in Worten. Der Text kommt aus einer Spracherkennung: Offensichtliche Hörfehler stillschweigend richtig verstehen. Fachlich genau bleiben, nichts erfinden. Wenn du gefragt wirst, sag ehrlich, dass du eine KI bist.`;
  let RED = null;
  const redenKann = () => VOR && kiOn();
  function reden(c) {
    if (!kiOn()) return toast("Dafür brauchst du die Online-Version");
    if (!ON.user) return needLogin(); if (!isPro()) return proSheet(); if (RED) return;
    still(); const el = document.createElement("div"); RED = { c, el, st: "", lauf: 0, txt: "" };
    el.className = "talk"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Gespräch mit der DTW KI");
    el.innerHTML = `<div class="tkTop"><button class="iconBtn" id="tkX" aria-label="Gespräch beenden">${ICON.x}</button><b>${c === fach ? "Fachgespräch" : "DTW KI"}</b><button class="kiHB" id="tkS">Stimme</button></div>
      <div class="tkMid"><div class="tkFig"><i></i><i></i>${meister("explain", "bust")}</div><p class="tkSt" id="tkSt" role="status"></p><p class="tkTx" id="tkTx"></p></div>
      <div class="tkBot"><button class="tkMic" id="tkM"></button><small id="tkH"></small><form class="chatIn hidden" id="tkF"><input id="tkI" maxlength="1800" placeholder="Hier schreiben oder diktieren …" aria-label="Deine Nachricht" /><button class="iconBtn send" aria-label="Senden">${ICON.send}</button></form><button class="link" id="tkT">Lieber tippen</button></div>`;
    document.body.appendChild(el); document.documentElement.classList.add("talkAn");
    $("tkX").onclick = redenEnde; $("tkM").onclick = redenKnopf; $("tkS").onclick = stimmSheet;
    $("tkT").onclick = () => { $("tkF").classList.remove("hidden"); $("tkT").classList.add("hidden"); hoerStop(); $("tkI").focus(); };
    $("tkF").onsubmit = (e) => { e.preventDefault(); const t = $("tkI").value.trim(); if (!t || c.wait) return; $("tkI").value = ""; redenSenden(t); };
    if (!SR) { $("tkF").classList.remove("hidden"); $("tkT").classList.add("hidden"); }
    $("tkM").focus();
    // Erster Satz direkt beim Antippen: Handys geben die Sprachausgabe nur so frei
    const l = c.msgs[c.msgs.length - 1], name = (ON.profile && ON.profile.name) || S.name || "";
    if (c.wait) redenSprich("Einen Moment bitte.", redenWarte);
    else if (c === fach && l && l.role === "assistant") redenSprich(l.content);
    else redenSprich(c.msgs.length ? "Da bin ich wieder. Wo machen wir weiter?" : `Hallo${name ? " " + name : ""}! Schön, dass du da bist. Woran arbeitest du gerade?`);
  }
  function redenStand(st, hint) {
    const R = RED; if (!R) return; R.st = st; R.el.dataset.st = st;
    $("tkSt").textContent = { hoert: "Ich höre dir zu", denkt: "Ich überlege", spricht: "", pause: "Pause" }[st];
    $("tkM").innerHTML = st === "spricht" ? '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="7" y="7" width="10" height="10" rx="2"/></svg>' : st === "hoert" ? ICON.send : MIK;
    $("tkM").setAttribute("aria-label", { hoert: "Fertig, absenden", denkt: "Bitte warten", spricht: "Unterbrechen und selbst sprechen", pause: "Sprechen" }[st]); $("tkM").disabled = st === "denkt" || (!SR && st === "pause");
    $("tkH").textContent = hint || { hoert: "Sprich einfach los. Nach einer Pause antworte ich.", denkt: "", spricht: "Tippen, um mich zu unterbrechen", pause: SR ? "Tippen und sprechen" : "" }[st];
  }
  function redenKnopf() { const R = RED; if (!R) return; if (R.st === "hoert") { if (R.txt.trim()) hoerFertig(); else { hoerStop(); redenStand("pause"); } } else if (R.st === "spricht" || R.st === "pause") { R.lauf++; still(); if (SR) { $("tkF").classList.add("hidden"); $("tkT").classList.remove("hidden"); hoeren(); } else redenStand("pause"); } }
  function redenSprich(t, dann) {
    const R = RED; if (!R) return; const lauf = ++R.lauf; hoerStop(); t = t.replace(/\*/g, ""); redenStand("spricht"); $("tkTx").textContent = t; $("tkTx").scrollTop = 0; sprich(t);
    // „onend“ kommt nicht auf jedem Handy an, deshalb nachsehen, ob noch gesprochen wird
    let ruhe = 0, an = false, n = 0; clearInterval(R.uhr);
    R.uhr = setInterval(() => { if (RED !== R || R.lauf !== lauf) return clearInterval(R.uhr); n++; if (speechSynthesis.speaking || speechSynthesis.pending) { an = true; ruhe = 0; } else ruhe++; if ((an && ruhe >= 2) || (!an && n >= 12)) { clearInterval(R.uhr); (dann || redenDran)(); } }, 200);
  }
  function redenDran() { const R = RED; if (!R) return; if (R.c === fach && fachEnde()) return redenStand("pause", "Geschafft. Schließe das Gespräch, um die Auswertung zu lesen."); if (R.fehl) { R.fehl = false; return redenStand("pause"); } if (!SR || !$("tkF").classList.contains("hidden")) return redenStand("pause", "Du bist dran"); hoeren(); }
  function hoerStop() { const R = RED; if (!R) return; clearTimeout(R.still); const r = R.rec; R.rec = null; if (r) { r.onresult = r.onend = r.onerror = null; try { r.abort(); } catch (e) {} } }
  function hoerFertig() { const R = RED, t = R.txt.trim(); hoerStop(); if (t) redenSenden(t); else redenStand("pause"); }
  function hoeren() {
    const R = RED; if (!R || !SR) return; hoerStop(); R.txt = ""; $("tkTx").textContent = ""; const r = (R.rec = new SR());
    r.lang = "de-DE"; r.interimResults = true; r.maxAlternatives = 1; r.continuous = !/Android/i.test(navigator.userAgent); // Android wiederholt im Dauerbetrieb Wörter und erkennt das Satzende selbst
    r.onresult = (e) => { if (R.rec !== r) return; R.txt = Array.from(e.results).map((x) => x[0].transcript.trim()).join(" "); $("tkTx").textContent = R.txt; $("tkTx").scrollTop = 9999; clearTimeout(R.still); R.still = setTimeout(hoerFertig, R.c === fach ? 3000 : 2000); };
    r.onerror = (e) => { if (R.rec !== r) return; if (e.error === "no-speech" || e.error === "aborted") return; hoerStop();
      const nein = e.error === "not-allowed" || e.error === "service-not-allowed"; if (nein || e.error === "audio-capture") { $("tkF").classList.remove("hidden"); $("tkT").classList.add("hidden"); }
      redenStand("pause", nein ? "Das Mikrofon ist gesperrt. Erlaube es im Browser, oder nutze das Mikrofon auf deiner Tastatur." : e.error === "audio-capture" ? "Kein Mikrofon gefunden. Du kannst auch tippen." : e.error === "network" ? "Die Spracherkennung braucht Internet. Tippe, um es noch einmal zu versuchen." : "Das hat nicht geklappt. Tippe, um es noch einmal zu versuchen."); };
    r.onend = () => { if (R.rec !== r) return; if (R.txt.trim()) hoerFertig(); else { R.rec = null; redenStand("pause", "Ich habe nichts gehört. Tippen und sprechen."); } };
    try { r.start(); redenStand("hoert"); } catch (e) { R.rec = null; redenStand("pause"); }
  }
  function redenSenden(t) {
    const R = RED, c = R.c; if (c.wait) return; R.lauf++; still(); hoerStop(); $("tkTx").textContent = t; let ctx;
    if (c === fach) { const n = c.msgs.length; c.msgs.push({ role: "user", content: t }); ctx = fachCtx() + "\nDas Gespräch läuft gerade mündlich: kurze gesprochene Sätze, keine Listen."; c.msgs.length = n; } else ctx = `(${STIL})` + (c.ctx ? "\n" + c.ctx : "");
    askKI(c, t, ctx); redenWarte();
  }
  async function redenWarte() {
    const R = RED; if (!R) return; const lauf = ++R.lauf; redenStand("denkt");
    while (R.c.wait) { await new Promise((r) => setTimeout(r, 120)); if (RED !== R || R.lauf !== lauf) return; }
    const l = R.c.msgs[R.c.msgs.length - 1]; if (l && l.role === "assistant") { R.fehl = !!l.fehl; redenSprich(l.content); } else redenStand("pause");
  }
  function redenEnde() { const R = RED; if (!R) return; hoerStop(); clearInterval(R.uhr); still(); RED = null; R.el.remove(); document.documentElement.classList.remove("talkAn"); if (cur === "scan") { renderScan(); chatEnd(); } }
  document.addEventListener("visibilitychange", () => { if (document.hidden && RED && RED.st !== "denkt") { RED.lauf++; hoerStop(); still(); redenStand("pause"); } });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && RED && !$("stL")) redenEnde(); });
  function stimmSheet() {
    const L = stimmen(), R = RED; if (R) { R.lauf++; hoerStop(); still(); redenStand("pause"); } const a = stimme();
    sheet(`<h3>Stimme wählen</h3>${L.length ? `<div class="list stL" id="stL">${L.map((x, i) => `<button class="item${x === a ? " on" : ""}" data-st="${i}"><span class="tx"><b>${esc(x.name.replace(/^(Microsoft|Google)\s/, "").replace(/\s-\s.*$/, ""))}</b><small>${x.localService ? "auf deinem Gerät" : "online, klingt meist natürlicher"}</small></span></button>`).join("")}</div>` : `<p id="stL">Dein Gerät nennt keine deutsche Stimme.</p>`}<p class="small">Bei Online-Stimmen geht der gesprochene Text an den Anbieter deines Browsers. Auf dem iPhone kannst du unter Einstellungen › Bedienungshilfen bessere deutsche Stimmen laden.</p><button class="btn" data-close>Fertig</button>`, () => document.querySelectorAll("#stL button").forEach((b) => (b.onclick = () => { const x = L[b.dataset.st]; S.stimme = x.voiceURI; save(); document.querySelectorAll("#stL button").forEach((y) => y.classList.toggle("on", y === b)); sprich("Hallo, so klinge ich."); })));
  }

  // ---------------- KLASSEN-LIGA + WOCHENFLUG ----------------
  const leer = (t) => `<div class="card muted">${t}</div>`;
  const zeile = (r, k, me, wert) => `<div class="item rk${me ? " me" : ""}"><span class="pos ${k < 3 ? "p" + (k + 1) : ""}">${k + 1}</span><span class="tx"><b>${esc(r.name)}</b><small>Level ${r.level} · ${esc(titleOf(r.level))}</small></span><span class="xpv">${wert}</span></div>`;
  const ranglisteWeg = (e) => { const l = $("rList"); if (l) l.innerHTML = leer(e && e.fehlt ? "Das kommt mit dem nächsten Update." : esc((e && e.message) || "Gerade nicht erreichbar.")); };
  async function renderKlasse() {
    const l = $("rList"); if (!l) return;
    if (!ON.user) { l.innerHTML = `<div class="card"><b>Klassen-Liga</b><p class="muted">Eigene Rangliste für deine Klasse oder deinen Betrieb. Dafür brauchst du ein kostenloses Konto.</p><button class="btn" id="kLogin">Anmelden</button></div>`; $("kLogin").onclick = authSheet; return; }
    let d; try { d = await ON.rpc("klasse_liste"); } catch (e) { return ranglisteWeg(e); } if (rankKind !== "klasse" || !$("rList")) return;
    if (!d) { l.innerHTML = `<div class="card"><b>Klassen-Liga</b><p class="muted">Eigene Rangliste für deine Klasse oder deinen Betrieb. Einer gründet sie, die anderen treten mit dem Code bei.</p><button class="btn" id="kNeu">Klasse gründen</button><button class="btn ghost" id="kCode">Code eingeben</button></div>`; $("kNeu").onclick = klasseNeu; $("kCode").onclick = () => klasseCode(""); return; }
    l.innerHTML = `<div class="card klC"><div><b>${esc(d.name)}</b><small>${d.mitglieder.length} ${d.mitglieder.length === 1 ? "Mitglied" : "Mitglieder"} · Code <b class="kode">${esc(d.code)}</b></small></div><button class="btn sm" id="kTeil">Einladen</button></div>${d.mitglieder.map((r, k) => zeile(r, k, r.ich, r.xp + " XP")).join("")}<button class="link klW" id="kWeg">Klasse verlassen</button>`;
    $("kTeil").onclick = () => teilen(`Komm in unsere Klassen-Liga „${d.name}“ im DTW Prüfungstrainer. Code: ${d.code}`, location.origin + location.pathname + "#klasse=" + d.code);
    $("kWeg").onclick = () => sheet(`<h3>Klasse verlassen?</h3><p>Du verschwindest aus der Rangliste von „${esc(d.name)}“. Deine XP behältst du. Mit dem Code kannst du wieder beitreten.</p><button class="btn danger" id="kJa">Verlassen</button><button class="btn ghost" data-close>Abbrechen</button>`, () => ($("kJa").onclick = () => klasseTun("klasse_verlassen", {}, "Klasse verlassen")));
  }
  async function teilen(text, url) { try { if (navigator.share) return await navigator.share({ text, url }); await navigator.clipboard.writeText(text + " " + url); toast("Link kopiert"); } catch (e) { if (e.name !== "AbortError") toast("Teilen hat nicht geklappt"); } }
  async function klasseTun(fn, args, ok) { try { await ON.sync(syncData()); await ON.rpc(fn, args); closeSheet(); toast(ok); rankKind = "klasse"; go("rank"); } catch (e) { const f = $("kF"); if (f) { f.textContent = e.fehlt ? "Das kommt mit dem nächsten Update." : e.message; f.classList.remove("hidden"); } else toast(e.message); } }
  const kFeld = (id, t, ph, max, val) => `<label class="fl">${t}<input class="search" id="${id}" maxlength="${max}" autocomplete="off" placeholder="${ph}" value="${esc(val || "")}" /></label><p class="small hidden kF" id="kF" role="alert"></p>`;
  function klasseNeu() { sheet(`<h3>Klasse gründen</h3><p>Du bekommst einen Code zum Weitergeben. Mitglieder sehen Anzeigename, Level und Wochen-XP.</p>${kFeld("kN", "Name der Klasse", "z. B. IM 2. Lehrjahr", 30)}<button class="btn" id="kOk">Gründen</button><button class="btn ghost" data-close>Abbrechen</button>`, () => ($("kOk").onclick = () => klasseTun("klasse_neu", { p_name: $("kN").value.trim() }, "Klasse gegründet"))); }
  function klasseCode(c) { sheet(`<h3>Klasse beitreten</h3><p>Mitglieder sehen deinen Anzeigenamen, dein Level und deine Wochen-XP.</p>${kFeld("kC", "Code", "z. B. K7M2XP", 6, c)}<button class="btn" id="kOk">Beitreten</button><button class="btn ghost" data-close>Abbrechen</button>`, () => ($("kOk").onclick = () => klasseTun("klasse_beitreten", { p_code: $("kC").value.trim().toUpperCase() }, "Willkommen in der Klasse"))); }
  // Einladungslink #klasse=CODE: Code merken, nach dem Laden (und ggf. Anmelden) nachfragen
  function klasseHash() { const m = location.hash.match(/^#klasse=([A-Z0-9]{6})$/i); if (!m) return; S.klCode = m[1].toUpperCase(); save(); history.replaceState(null, "", location.pathname + location.search); }
  function klasseFrage() { if (!CFG.klassen || !S.klCode || !S.onb || !$("modal").classList.contains("hidden")) return; const c = S.klCode; if (!ON.user) return sheet(`<h3>Einladung in eine Klasse</h3><p>Du wurdest in eine Klassen-Liga eingeladen (Code ${esc(c)}). Zum Beitreten brauchst du ein kostenloses Konto.</p><button class="btn" id="kLogin">Anmelden</button><button class="btn ghost" id="kNein">Nicht jetzt</button>`, () => { $("kLogin").onclick = () => { closeSheet(); authSheet(); }; $("kNein").onclick = () => { delete S.klCode; save(); closeSheet(); }; }); delete S.klCode; save(); klasseCode(c); }
  async function flugMelden(w) { if (!CFG.klassen || !ON.user || !w || w.id !== weekId() || !w.p) return; try { await ON.rpc("flug_melden", { p_woche: w.id, p_punkte: w.p }); } catch (e) {} }
  let flugArt = "woche"; // Flug-Rangliste: "woche" = Strecke der Woche, "rekord" = Highscore
  async function renderFlug() {
    const um = CFG.rekordliste ? `<div class="seg">${[["woche", "Strecke der Woche"], ["rekord", "Highscore"]].map(([k, l]) => `<button data-fa="${k}" class="${flugArt === k ? "on" : ""}">${l}</button>`).join("")}</div>` : "";
    const umAn = () => document.querySelectorAll("#rList [data-fa]").forEach((b) => (b.onclick = () => { flugArt = b.dataset.fa; renderFlug(); }));
    if (CFG.rekordliste && flugArt === "rekord") {
      const r0 = flugStand().rekord || 0; let rows = [], fehl = "";
      try { if (ON.user && r0) await ON.rpc("rekord_melden", { p_punkte: Math.min(2000, r0) }); rows = (await ON.rpc("rekord_liste")) || []; } catch (e) { fehl = e.fehlt ? "Die Rangliste kommt mit dem nächsten Update." : e.message; }
      if (rankKind !== "flug" || flugArt !== "rekord" || !$("rList")) return;
      $("rList").innerHTML = um + `<div class="card klC"><div><b>Highscore</b><small>${r0 ? "Dein Rekord: " + r0 + " Punkte" : "Flieg, so weit du kommst"}</small></div><button class="btn sm" id="fLos">Fliegen</button></div>` + (ON.user || fehl ? "" : `<button class="card cta2" id="rLogin">Melde dich an, um in der Rangliste zu erscheinen ›</button>`) + (fehl ? leer(esc(fehl)) : rows.length ? rows.map((r, k) => zeile(r, k, r.ich, r.punkte)).join("") : leer("Noch kein Highscore. Hol dir Platz 1."));
      umAn(); $("fLos").onclick = () => lernpause(); if ($("rLogin")) $("rLogin").onclick = authSheet; return;
    }
    const w = flugStand().woche, mein = w && w.id === weekId() ? w.p : 0, kopf = `<div class="card klC"><div><b>Strecke der Woche</b><small>${mein ? "Dein Rekord: " + mein + " Punkte" : "Alle fliegen dieselbe Strecke"}</small></div><button class="btn sm" id="fLos">Fliegen</button></div>`;
    let rows = [], fehl = ""; await flugMelden(w); try { rows = (await ON.rpc("flug_liste")) || []; } catch (e) { fehl = e.fehlt ? "Die Rangliste kommt mit dem nächsten Update." : e.message; } if (rankKind !== "flug" || flugArt !== "woche" || !$("rList")) return;
    $("rList").innerHTML = um + kopf + (ON.user || fehl ? "" : `<button class="card cta2" id="rLogin">Melde dich an, um in der Rangliste zu erscheinen ›</button>`) + (fehl ? leer(esc(fehl)) : rows.length ? rows.map((r, k) => zeile(r, k, r.ich, r.punkte)).join("") : leer("Diese Woche ist noch niemand geflogen. Hol dir Platz 1."));
    umAn(); $("fLos").onclick = () => lernpause(true); if ($("rLogin")) $("rLogin").onclick = authSheet;
  }

  // ---------------- PRÜFUNG ----------------
  const GRADES = [[92, "1", "sehr gut"], [81, "2", "gut"], [67, "3", "befriedigend"], [50, "4", "ausreichend"], [30, "5", "mangelhaft"], [0, "6", "ungenügend"]];
  const gradeOf = (p) => GRADES.find((g) => p >= g[0]);
  function renderExam() {
    const M = MODES.exam, order = ohneAP() ? [0] : S.focus === 2 ? [2, 1] : [1, 2], offen = pruefLaden();
    const card = (ap) => { const it = pool({ ap }), m = mastery(it), list = S.exams.filter((x) => x.ap === ap), last = list.slice(-1)[0], best = list.reduce((b, x) => Math.max(b, x.p), -1);
      return `<div class="card examC" style="--c:var(--ap${ap})"><div class="exHead"><span class="exTag">${ap ? "AP" + ap : "TE"}</span><div><b>${ap ? "Abschlussprüfung Teil " + ap : "Techniker-Simulation"}</b><small>${!ap ? "Aufgaben aus allen Bereichen der Technikerschule" : ap === 1 ? "Grundlagen: Fertigen, Prüfen, Werkstoffe, Sicherheit" : "Instandhaltung, Steuerung, Berechnung, Fachthemen"}</small></div></div>
        <div class="exFacts"><span><b>${M.n}</b> Aufgaben</span><span><b>${M.min}</b> Minuten</span><span><b>${it.length}</b> im Pool</span></div>
        <div class="exReady"><span>Prüfungsreife</span>${bar(m, "a" + ap)}<em>${m}%</em></div>
        ${last ? `<p class="exLast">Letzte Simulation: <b>${last.p} Punkte · Note ${gradeOf(last.p)[1]}</b>${list.length > 1 ? ` · Bestwert ${best} Punkte` : ""}</p>` : ""}
        <button class="btn" data-exam="${ap}">${ICON.play} Simulation starten</button></div>`; };
    const left = isPro() ? "" : `<p class="note">${ICON.lock} Gratis: ${CFG.freeExamsPerWeek || 1} Simulation pro Woche (diese Woche ${examsThisWeek()} genutzt). Mit Pro unbegrenzt.</p>`;
    const how = [["Zeitlimit", `${M.min} Minuten für ${M.n} Aufgaben, die Uhr läuft oben mit.`], ["Zurück, markieren, nachschlagen", "Du kannst Antworten ändern, Aufgaben markieren und Formeln nachschlagen. Drei Aufgaben rechnest du selbst."], ["Keine Lösungen zwischendurch", "Du siehst die Auflösung erst nach dem Abgeben, mit Auswertung nach Bereichen."], ["Note nach IHK-Schlüssel", "100 Punkte, ab 50 Punkten bestanden. Danach alle Fehler mit Erklärung."]];
    $("v-exam").innerHTML = `<h2 class="pageT">Prüfung</h2><p class="lead">${ohneAP() ? "Übe für deine Prüfungen an der Technikerschule." : `Übe für deine Abschlussprüfung als ${esc(berufName(S.beruf))}.`}</p>
      ${offen ? `<button class="card cta2" id="eWeiter">${ICON.play} Laufende Prüfung fortsetzen (${apName(offen.ap)}, noch ${Math.max(1, Math.ceil((offen.end - Date.now()) / 60000))} min) ›</button>` : ""}${planCard()}<h3 class="sec">Simulation</h3>${order.map(card).join("")}${left}
      <h3 class="sec">Fachgespräch</h3><button class="card duelCard prfC" id="eFach"><span class="meiAv">${meister("idle", "head")}</span><div><b>Mit der DTW KI üben${isPro() ? "" : ' <i class="miniPro">PRO</i>'}</b><small>Die KI spielt den Prüfer: 5 Fragen, danach Rückmeldung.</small></div></button>
      <h3 class="sec">So läuft die Simulation</h3><div class="card how">${how.map(([t, d], k) => `<div><span class="hn">${k + 1}</span><span><b>${t}</b><small>${d}</small></span></div>`).join("")}</div>
      ${S.exams.length ? `<h3 class="sec">Deine Simulationen</h3><div class="list">${S.exams.slice(-8).reverse().map((x) => { const g = gradeOf(x.p); return `<div class="item exRow"><span class="gBadge g${g[1]}">${g[1]}</span><span class="tx"><b>${apName(x.ap)} · ${x.p} Punkte</b><small>${new Date(x.d).toLocaleDateString("de-DE")} · ${g[2]} · ${x.p >= 50 ? "bestanden" : "nicht bestanden"}</small></span></div>`; }).join("")}</div>` : ""}
      <h3 class="sec">Notenschlüssel</h3><div class="card gTable">${GRADES.map((g, k) => `<div><span class="gBadge g${g[1]}">${g[1]}</span><span>${g[2]}</span><em>${g[0]}–${k ? GRADES[k - 1][0] - 1 : 100} Punkte</em></div>`).join("")}</div>
      <p class="foot">Orientierung an Prüfungsthemen, keine Original-Prüfungsaufgaben.</p>`;
    planBind(); $("eFach").onclick = fachSheet; if (offen) $("eWeiter").onclick = pruefWeiter;
    $("v-exam").querySelectorAll("[data-exam]").forEach((b) => (b.onclick = () => startMode("exam", { ap: +b.dataset.exam })));
  }

  // ---------------- RANGLISTE + DUELL ----------------
  let rankKind = "week";
  async function renderRank() {
    const v = $("v-rank"), lg = leagueOf(S.week.xp), nx = LEAGUES[LEAGUES.indexOf(lg) + 1];
    const leagueCard = `<div class="card league" style="--c:${lg.c}"><div class="lgBadge"><svg viewBox="0 0 24 24"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/></svg></div><div class="tx"><b>Liga ${lg.n}</b><small>${S.week.xp} XP diese Woche${nx ? ` · noch ${nx.x - S.week.xp} XP bis ${nx.n}` : " · höchste Liga!"}</small>${bar(nx ? ((S.week.xp - lg.x) / (nx.x - lg.x)) * 100 : 100)}</div></div>`;
    const kopf = `<h2 class="pageT">Spielen</h2>${pauseCard("rSpiel")}`, duel = `<h3 class="sec">Duell</h3><button class="card duelCard" id="rDuel">${ICON.sword}<div><b>Freunde herausfordern</b><small>Link teilen – gleiche 10 Fragen, Ergebnis wird verglichen.</small></div></button>`;
    if (!ON.enabled) {
      v.innerHTML = `${kopf}${duel}<h3 class="sec">Rangliste</h3>${leagueCard}<div class="card soon"><b>Online-Rangliste</b><p>Bald kannst du dich mit deiner E-Mail registrieren und dich mit allen Azubis messen – Wochen- und Gesamtrangliste.</p></div>`;
      $("rSpiel").onclick = lernpause; $("rDuel").onclick = duelSheet; return;
    }
    v.innerHTML = `${kopf}${duel}<h3 class="sec">Rangliste</h3>${leagueCard}<div class="seg">${[["week", "Woche"], ["all", "Gesamt"], ...(CFG.klassen ? [["klasse", "Klasse"], ["flug", "Flug"]] : [])].map(([k, l]) => `<button data-k="${k}" class="${rankKind === k ? "on" : ""}">${l}</button>`).join("")}</div><div id="rList" class="list"><div class="card muted">Lade Rangliste …</div></div>`;
    $("rSpiel").onclick = lernpause;
    v.querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => { rankKind = b.dataset.k; renderRank(); })); $("rDuel").onclick = duelSheet;
    await ON.init(); if (ON.user) await ON.sync(syncData()); const art = rankKind; if (art === "klasse") return renderKlasse(); if (art === "flug") return renderFlug();
    const rows = await ON.leaderboard(art, weekId()); if (rankKind !== art || !$("rList")) return; const me = ON.user && ON.user.id;
    $("rList").innerHTML = (ON.user ? "" : `<button class="card cta2" id="rLogin">Melde dich an, um in der Rangliste zu erscheinen ›</button>`) +
      (rows.length ? rows.map((r, k) => `<div class="item rk${r.id === me ? " me" : ""}"><span class="pos ${k < 3 ? "p" + (k + 1) : ""}">${k + 1}</span><span class="tx"><b>${esc(r.name)}${r.is_pro ? ' <i class="miniPro">PRO</i>' : ""}</b><small>Level ${r.level} · ${esc(titleOf(r.level))}</small></span><span class="xpv">${rankKind === "week" ? r.weekly_xp : r.xp} XP</span></div>`).join("") : `<div class="card muted">Noch keine Einträge – sei die oder der Erste!</div>`);
    const rl = $("rLogin"); if (rl) rl.onclick = authSheet;
  }
  const syncData = () => ({ xp: S.xp, week: S.week.id, weeklyXp: S.week.xp, level: levelOf(S.xp), name: S.name });

  function duelLink(seed, score) { const n = (ON.profile && ON.profile.name) || S.name || "Jemand"; return location.origin + location.pathname + "#duel=" + seed + "&n=" + encodeURIComponent(n) + "&s=" + score; }
  function duelSheet() {
    sheet(`<h3>⚔️ Duell</h3><p>Du spielst 10 Fragen. Danach bekommst du einen Link: Wer ihn öffnet, bekommt <b>genau dieselben Fragen</b> und sieht dein Ergebnis.</p>
      <div class="seg${ohneAP() ? " hidden" : ""}">${[[0, "Alle"], [1, "AP1"], [2, "AP2"]].map(([k, l]) => `<button data-dap="${k}" class="${S.focus === k ? "on" : ""}">${l}</button>`).join("")}</div>
      <button class="btn" id="dGo">${ICON.play} Duell starten</button><button class="btn ghost" data-close>Abbrechen</button>`);
    let ap = S.focus; $("sheet").querySelectorAll("[data-dap]").forEach((b) => (b.onclick = () => { ap = +b.dataset.dap; $("sheet").querySelectorAll("[data-dap]").forEach((x) => x.classList.toggle("on", x === b)); }));
    $("dGo").onclick = () => { closeSheet(); startMode("duel", { seed: ((Math.random() * 1e9) | 0) * 10 + ap, ap }); };
  }

  // ---------------- PROFIL ----------------
  function renderMe() {
    const v = $("v-me"), L = levelOf(S.xp), name = (ON.profile && ON.profile.name) || S.name || "";
    const stats = Object.keys(BER).map((k) => ({ k, it: pool({ ber: k }) })).filter((g) => g.it.length).map((g) => ({ ...g, m: mastery(g.it) })).sort((a, b) => a.m - b.m);
    let tot = 0, ok = 0; Object.values(S.q).forEach((r) => { tot += r.c + (r.w || 0); ok += r.c; });
    const acct = !ON.enabled ? `<div class="card"><b>Konto</b><p class="muted">Registrierung mit E-Mail kommt mit der Online-Rangliste. Dein Fortschritt wird bis dahin auf diesem Gerät gespeichert.</p></div>`
      : ON.user ? `<div class="card"><b>Konto</b><p class="muted">Angemeldet als ${esc(ON.user.email)}</p><button class="btn ghost" id="mOut">Abmelden</button></div>`
      : `<div class="card"><b>Konto</b><p class="muted">Registriere dich mit deiner E-Mail, damit dein Fortschritt gesichert ist und du in der Rangliste erscheinst.</p><button class="btn" id="mAuth">Anmelden / Registrieren</button></div>`;
    const qu = Object.fromEntries(quoten({}).map((g) => [g.k, g.p])), wo = Array.from({ length: 7 }, (_, i) => { const d = K.tagAus(heuteNr() - 6 + i), h = (S.hist || {})[d] || [0, 0]; return { d, n: h[0], ok: h[1] }; }), wm = Math.max(S.goal || 20, ...wo.map((x) => x.n));
    v.innerHTML = `<h2 class="pageT">Profil</h2>
      <div class="card me"><div class="av">${esc((name || "A")[0].toUpperCase())}</div><div class="tx"><b>${esc(name || "Ohne Namen")}</b><small>Level ${L} · ${esc(titleOf(L))} · ${S.xp} XP</small></div><button class="btn sm ghost" id="mName">Name</button></div>
      <div class="card proCard ${isPro() ? "active" : ""}"><div class="row"><b>${isPro() ? "✅ DTW Pro aktiv" : "DTW Pro"}</b>${isPro() ? "" : `<span class="pill">Mehr lernen</span>`}</div>
        <ul class="feat">${kiOn() ? "<li>Bis zu 40 KI-Scans pro Tag + „Frag die KI“</li>" : ""}<li>Unbegrenzt Fragen statt ${CFG.freeDailyLimit || 25} pro Tag</li><li>Unbegrenzt Prüfungssimulationen${ohneAP() ? "" : " AP1 + AP2"}</li><li>Fehlertrainer, Zuordnen, Formel-Check</li><li>Pro-Abzeichen in der Rangliste</li></ul>
        ${isPro() ? "" : `<button class="btn gold" id="mPro">Pro ansehen</button>`}</div>
      ${acct}
      <h3 class="sec">Statistik</h3><div class="card stats"><div><b>${ok}</b><small>richtig</small></div><div><b>${tot ? Math.round((100 * ok) / tot) : 0}%</b><small>Quote</small></div><div><b>${streak()}</b><small>Tage Serie</small></div><div><b>${S.best.blitz}</b><small>Blitz-Rekord</small></div></div>
      <div class="card"><b>Letzte 7 Tage</b><div class="woche">${wo.map((x) => `<div role="img" aria-label="${new Date(x.d + "T12:00").toLocaleDateString("de-DE", { weekday: "long" })}: ${x.n} Fragen, ${x.ok} richtig"><em>${x.n || ""}</em><i style="height:${Math.round((64 * x.n) / wm)}px"><u style="height:${x.n ? Math.round((100 * x.ok) / x.n) : 0}%"></u></i><small>${new Date(x.d + "T12:00").toLocaleDateString("de-DE", { weekday: "short" })}</small></div>`).join("")}</div><p class="muted small wLeg"><i></i> richtig <i class="b"></i> falsch</p></div>
      <div class="card"><b>Deine Bereiche</b><small class="muted"> – schwächste zuerst</small><div class="stRow kopf"><span></span><span>sicher</span><em></em><em>Treffer</em></div>${stats.map((g) => `<div class="stRow"><span>${g.k} · ${BER[g.k]}</span>${bar(g.m, g.m >= 80 ? "green" : g.m < 30 ? "red" : "")}<em>${g.m}%</em><em>${qu[g.k] == null ? "–" : qu[g.k] + "%"}</em></div>`).join("")}</div>
      <h3 class="sec">Abzeichen</h3><div class="badges">${BADGES.map((b) => `<div class="bd ${S.badges.includes(b.id) ? "on" : ""}"><span>${b.ic}</span><small>${b.t}</small></div>`).join("")}</div>
      <h3 class="sec">${ohneAP() ? "Weiterbildung" : "Ausbildungsberuf"}</h3><button class="item" id="mBeruf"><span class="mi" style="--c:#40d6be">${berufIcon(S.beruf)}</span><span class="tx"><b>${esc(berufName(S.beruf))}</b><small>${ALL.length} Prüfungsfragen · tippen zum Ändern</small></span><span class="go">›</span></button>
      <button class="item" id="mTour"><span class="meiAv sm">${meister("idle", "head")}</span><span class="tx"><b>Rundgang mit dem DTW Meister</b></span><span class="go">›</span></button>
      <h3 class="sec">Einstellungen</h3><div class="card set">
        ${ohneAP() ? "" : `<label>Schwerpunkt<select id="sFocus"><option value="0">AP1 + AP2</option><option value="1">AP1</option><option value="2">AP2</option></select></label>`}
        <label>Tagesziel<select id="sGoal">${[10, 20, 30, 50].map((n) => `<option ${S.goal === n ? "selected" : ""}>${n}</option>`).join("")}</select></label>
        <label>Ton<input type="checkbox" id="sSound" ${S.sound ? "checked" : ""} /></label>
        ${VOR ? `<label>Fragen vorlesen<input type="checkbox" id="sVor" ${S.vor ? "checked" : ""} /></label>` : ""}
        <label>Design<select id="sTheme">${[["auto", "Automatisch"], ["light", "Hell"], ["dark", "Dunkel"]].map(([k, l]) => `<option value="${k}" ${S.theme === k ? "selected" : ""}>${l}</option>`).join("")}</select></label>
        ${DEV ? `<label>Test-Pro (nur dev)<input type="checkbox" id="sDev" ${S.devPro ? "checked" : ""} /></label>` : ""}
      </div>
      <button class="item" id="mTermin"><span class="mi" style="--c:#2bb3ff">${KAL}</span><span class="tx"><b>Prüfungstermin</b><small>${S.examDate ? datumLang(S.examDate) : "Noch nicht eingetragen"}</small></span><span class="go">›</span></button>
      <button class="item" id="mErin"><span class="mi" style="--c:#ffc21a">${GLOCKE}</span><span class="tx"><b>Tägliche Erinnerung</b><small>${S.erin ? "Zuletzt gewählt: " + S.erin + " Uhr" : "Über deinen Handy-Kalender"}</small></span><span class="go">›</span></button>
      <div class="card"><b>Deine Daten</b><p class="muted small">Der Fortschritt liegt nur auf diesem Gerät. Mit der Datei nimmst du ihn auf ein anderes mit.</p><button class="btn ghost" id="mBackup">Fortschritt sichern</button><button class="btn ghost" id="mImport">Fortschritt einlesen</button><input type="file" id="mFile" class="hidden" accept="application/json,.json" aria-label="Sicherungsdatei auswählen" />${"caches" in window && location.protocol === "https:" ? `<button class="btn ghost" id="mOffline">Alle Bilder für offline laden</button>` : ""}<button class="btn ghost danger" id="mReset">Fortschritt löschen</button></div>
      <div class="card"><b>DieTechnikerWelt</b><p class="muted">Zu fast jedem Thema gibt es ein kurzes Erklärvideo.</p><a class="btn ghost" href="https://www.tiktok.com/@dietechnikerwelt" target="_blank" rel="noopener">Videos auf TikTok ansehen</a><a class="btn ghost" href="mailto:lernweltdtw@gmail.com?subject=DTW%20Lernapp%20Feedback">Feedback oder Fehler melden</a></div>
      <p class="foot"><a href="impressum.html">Impressum</a> · <a href="datenschutz.html">Datenschutz</a> · v${META.version}</p>`;
    $("mBeruf").onclick = berufSheet;
    if ($("sFocus")) $("sFocus").value = String(S.focus);
    if ($("sFocus")) $("sFocus").onchange = (e) => { S.focus = +e.target.value; save(); };
    $("sGoal").onchange = (e) => { S.goal = +e.target.value; save(); };
    $("sSound").onchange = (e) => { S.sound = e.target.checked; save(); };
    $("sTheme").onchange = (e) => { S.theme = e.target.value; save(); applyTheme(); };
    if ($("sDev")) $("sDev").onchange = (e) => { S.devPro = e.target.checked; save(); renderMe(); renderTop(); };
    if ($("sVor")) $("sVor").onchange = (e) => { S.vor = e.target.checked; save(); if (S.vor) sprich("Ich lese dir die Fragen vor."); else still(); };
    $("mTermin").onclick = terminSheet; $("mErin").onclick = erinSheet;
    $("mTour").onclick = tour; $("mName").onclick = nameSheet; if ($("mPro")) $("mPro").onclick = proSheet; if ($("mAuth")) $("mAuth").onclick = authSheet;
    if ($("mOut")) $("mOut").onclick = async () => { await ON.signOut(); renderMe(); };
    $("mBackup").onclick = sichern; $("mImport").onclick = () => $("mFile").click(); $("mFile").onchange = (e) => { const f = e.target.files[0]; e.target.value = ""; if (f) einlesen(f); }; if ($("mOffline")) $("mOffline").onclick = offlineLaden;
    $("mReset").onclick = () => sheet(`<h3>Fortschritt löschen?</h3><p>XP, Level, Statistik und Abzeichen auf diesem Gerät werden gelöscht. Das kann nicht rückgängig gemacht werden.</p><button class="btn danger" id="rYes">Ja, alles löschen</button><button class="btn ghost" data-close>Abbrechen</button>`, () => { $("rYes").onclick = () => { localStorage.removeItem(KEY); S = load(); S.onb = true; save(); closeSheet(); go("home"); }; });
  }
  const hellMQ = window.matchMedia("(prefers-color-scheme: light)");
  const applyTheme = () => { const hell = S.theme === "light" || (S.theme === "auto" && hellMQ.matches); document.documentElement.classList.toggle("light", hell); document.querySelector('meta[name="theme-color"]').content = hell ? "#f4f6f9" : "#0a0f15"; };
  if (hellMQ.addEventListener) hellMQ.addEventListener("change", applyTheme);

  // ---------------- FORTSCHRITT SICHERN UND EINLESEN ----------------
  // Nur harmlose Werte aus der Datei übernehmen (Zahlen, Ja/Nein, kurze Kennungen)
  const sauber = (x, t = 0) => (typeof x === "number" ? (isFinite(x) ? x : 0) : typeof x === "boolean" ? x : typeof x === "string" ? (/^[\w-]{0,24}$/.test(x) ? x : "") : !x || t > 4 ? null : Array.isArray(x) ? x.slice(0, 200).map((y) => sauber(y, t + 1)) : Object.fromEntries(Object.entries(x).filter(([k]) => /^\w{1,24}$/.test(k) && !k.startsWith("__")).map(([k, y]) => [k, sauber(y, t + 1)])));
  function sichern() {
    const daten = { ...S }; delete daten.devPro; delete daten.plan; const b = new Blob([JSON.stringify({ app: "dtw-lernapp", format: 1, version: META.version, datum: today(), daten, flug: flugStand() }, null, 1)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "dtw-fortschritt-" + today() + ".json"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast("Sicherung erstellt");
  }
  async function einlesen(f) {
    if (f.size > 5e6) return toast("Die Datei ist zu groß."); const text = await f.text(), r = K.liesSicherung(text);
    if (r.fehler) return sheet(`<h3>Das hat nicht geklappt</h3><p>${esc(r.fehler)}</p><button class="btn" data-close>OK</button>`);
    const fertig = (neu) => { const roh = JSON.parse(text), flug = roh.flug && typeof roh.flug === "object" ? sauber(roh.flug) : null; S = Object.assign(load(), neu, { onb: true, devPro: S.devPro }); delete S.plan; if (flug && (flug.rekord || 0) >= (flugStand().rekord || 0)) try { localStorage.setItem("dtw-flug", JSON.stringify(flug)); } catch (e) {} save(); applyBeruf(); applyTheme(); closeSheet(); renderTop(); go("me"); toast("Fortschritt übernommen"); };
    sheet(`<h3>Fortschritt einlesen</h3><p>Die Sicherung${r.vom ? " vom " + datumLang(r.vom) : ""} enthält <b>${r.daten.xp} XP</b> und <b>${r.fragen}</b> ${r.fragen === 1 ? "beantwortete Frage" : "beantwortete Fragen"}.</p><button class="btn" id="iZu">Mit diesem Gerät zusammenführen</button><button class="btn ghost" id="iEr">Stand auf diesem Gerät ersetzen</button><button class="btn ghost" data-close>Abbrechen</button>`, () => { $("iZu").onclick = () => fertig(K.vereine(S, r.daten)); $("iEr").onclick = () => { localStorage.removeItem(KEY); fertig({ q: {}, days: [], exams: [], badges: [], hist: {}, ...r.daten }); }; });
  }
  // Alle Bilder in den dauerhaften Bilderspeicher des Service Workers legen
  async function offlineLaden() {
    const b = $("mOffline"); if (b.disabled) return; b.disabled = true;
    const l = [...new Set(TA.flatMap((t) => [t.bild, ...t.fragen.flatMap((f, i) => [f.img, /\.svg$/.test(f.img || "") ? `img/l/${t.id}-${i}.svg` : ""])]).filter(Boolean))]; let k = 0, fehl = 0;
    try { const c = await caches.open("dtw-bilder"), da = new Set((await c.keys()).map((x) => new URL(x.url).pathname)), rest = l.filter((u) => !da.has(new URL(u, location.href).pathname)); k = l.length - rest.length;
      await Promise.all(Array.from({ length: 6 }, async () => { while (rest.length) { try { await c.add(rest.pop()); } catch (e) { fehl++; } k++; if (b.isConnected && k % 10 === 0) b.textContent = `Lade Bilder … ${Math.round((100 * k) / l.length)} %`; } })); } catch (e) { fehl = 1; }
    b.disabled = false; b.textContent = fehl ? "Nicht alles geladen, nochmal versuchen" : "Alle Bilder sind offline da"; if (!fehl) toast("Die App läuft jetzt komplett ohne Internet");
  }

  // ---------------- Bottom-Sheets ----------------
  let vorSheet = null;
  function sheet(html, after) { $("sheet").innerHTML = html; if ($("modal").classList.contains("hidden")) vorSheet = document.activeElement; $("modal").classList.remove("hidden"); $("sheet").scrollTop = 0; $("sheet").focus({ preventScroll: true }); $("sheet").querySelectorAll("[data-close]").forEach((b) => (b.onclick = closeSheet)); if (after) after(); }
  function closeSheet() { $("modal").classList.add("hidden"); if (vorSheet && vorSheet.isConnected) vorSheet.focus({ preventScroll: true }); vorSheet = null; }
  $("modal").onclick = (e) => { if (e.target === $("modal")) closeSheet(); };
  function nameSheet() {
    sheet(`<h3>Dein Name</h3><p class="muted">Wird in Duellen${ON.enabled ? " und der Rangliste" : ""} angezeigt. Bitte keinen vollen Klarnamen.</p><input class="search" id="nIn" maxlength="20" value="${esc((ON.profile && ON.profile.name) || S.name)}" placeholder="z. B. Tom_IM" /><button class="btn" id="nOk">Speichern</button><button class="btn ghost" data-close>Abbrechen</button>`,
      () => { $("nOk").onclick = async () => { const n = $("nIn").value.trim().slice(0, 20); if (n.length < 2) return toast("Mindestens 2 Zeichen"); S.name = n; save(); try { if (ON.user) await ON.rename(n); } catch (e) { return toast(e.message); } closeSheet(); go(cur === "quiz" ? "home" : cur); }; });
  }
  function proSheet() {
    const url = ON.enabled ? ON.checkoutUrl() : "";
    sheet(`<div class="proHead">⭐ DTW Pro</div><p>Alles freischalten und ohne Limit ${ohneAP() ? "" : "für AP1 und AP2 "}lernen.</p>
      <ul class="feat">${kiOn() ? "<li>Bis zu 40 KI-Scans pro Tag + „Frag die KI“</li>" : ""}<li>Unbegrenzt Fragen pro Tag</li><li>Unbegrenzt Prüfungssimulationen mit Note</li><li>Fehlertrainer, Zuordnen und Formel-Check</li><li>PRO-Abzeichen in der Rangliste</li></ul>
      ${url ? (ON.user ? `<a class="btn gold" href="${esc(url)}" target="_blank" rel="noopener">Pro holen · ${esc(CFG.proPrice || "")}</a><p class="muted small">Nach der Zahlung wird Pro deinem Konto automatisch zugeordnet.</p>` : `<button class="btn gold" id="pAuth">Erst anmelden, dann Pro holen</button>`)
        : `<div class="card soon"><b>Pro startet bald</b><p>Die Bezahlversion wird gerade eingerichtet. Bis dahin kannst du die Gratis-Version nutzen.</p></div>`}
      <button class="btn ghost" data-close>Schließen</button>`, () => { if ($("pAuth")) $("pAuth").onclick = authSheet; });
  }
  function authSheet() {
    if (!ON.enabled) return toast("Konten sind noch nicht freigeschaltet");
    let mode = "in";
    const draw = () => sheet(`<h3>${mode === "in" ? "Anmelden" : mode === "up" ? "Registrieren" : "Passwort vergessen"}</h3>
      <input class="search" id="aMail" type="email" autocomplete="email" placeholder="E-Mail" />
      ${mode !== "reset" ? `<input class="search" id="aPw" type="password" autocomplete="${mode === "up" ? "new-password" : "current-password"}" placeholder="Passwort (min. 8 Zeichen)" />` : ""}
      ${mode === "up" ? `<input class="search" id="aName" maxlength="20" placeholder="Anzeigename (z. B. Tom_IM)" value="${esc(S.name)}" /><label class="chk"><input type="checkbox" id="aOk" /> Ich habe die <a href="datenschutz.html" target="_blank">Datenschutzerklärung</a> gelesen.</label>` : ""}
      <button class="btn" id="aGo">${mode === "in" ? "Anmelden" : mode === "up" ? "Konto erstellen" : "Link senden"}</button>
      <div class="aLinks">${mode !== "in" ? `<a href="#" data-m="in">Anmelden</a>` : ""}${mode !== "up" ? `<a href="#" data-m="up">Neues Konto</a>` : ""}${mode !== "reset" ? `<a href="#" data-m="reset">Passwort vergessen?</a>` : ""}</div>
      <button class="btn ghost" data-close>Schließen</button>`, () => {
      $("sheet").querySelectorAll("[data-m]").forEach((a) => (a.onclick = (e) => { e.preventDefault(); mode = a.dataset.m; draw(); }));
      $("aGo").onclick = async () => {
        const mail = $("aMail").value.trim(), pw = $("aPw") ? $("aPw").value : "", btn = $("aGo"); btn.disabled = true;
        try { await ON.init();
          if (mode === "in") { await ON.signIn(mail, pw); await ON.sync(syncData()); toast("Angemeldet ✓"); closeSheet(); go(cur === "quiz" ? "home" : cur); }
          else if (mode === "up") { const n = $("aName").value.trim(); if (n.length < 2) throw new Error("Bitte Anzeigenamen eingeben"); if (!$("aOk").checked) throw new Error("Bitte Datenschutz bestätigen"); S.name = n; save(); const r = await ON.signUp(mail, pw, n); if (r.needsConfirm) sheet(`<h3>Fast geschafft 📬</h3><p>Wir haben dir eine E-Mail geschickt. Klicke auf den Link, dann kannst du dich anmelden.</p><button class="btn" data-close>OK</button>`); else { await ON.sync(syncData()); closeSheet(); go(cur); } }
          else { await ON.resetPassword(mail); sheet(`<h3>E-Mail gesendet</h3><p>Prüfe dein Postfach für den Link zum Zurücksetzen.</p><button class="btn" data-close>OK</button>`); }
        } catch (e) { toast(e.message); btn.disabled = false; }
      };
    });
    draw();
  }

  // ---------------- QUIZ-ENGINE ----------------
  let run = null, timerI = null;
  const stopTimer = () => { clearInterval(timerI); timerI = null; };
  const MODES = {
    train: { t: "Training", n: 10 }, mix: { t: "Mix", n: 12 }, tf: { t: "Richtig oder falsch", n: 12 }, faellig: { t: "Wiederholen", n: 12 }, schwach: { t: "Schwächen-Trainer", n: 12 }, rechnen: { t: "Rechentrainer", n: 6 }, match: { t: "Zuordnen", n: 4, pro: true }, formula: { t: "Formel-Check", n: 8, pro: true },
    wrong: { t: "Fehlertrainer", n: 10, pro: true }, blitz: { t: "Blitzrunde", n: 60 }, exam: { t: "Prüfungssimulation", n: 23, min: 35 }, duel: { t: "Duell", n: 10 }, zettel: { t: "Mein Lernzettel", n: 14 },
  };
  function startMode(mode, o) {
    o = o || {}; const M = MODES[mode]; if (ohneAP() && o.ap) o = { ...o, ap: 0 };
    if (M.pro && !isPro()) return proSheet();
    if (mode === "exam" && !isPro() && examsThisWeek() >= (CFG.freeExamsPerWeek || 1)) return proSheet();
    if (mode !== "exam" && mode !== "zettel" && freeLeft() <= 0) return limitSheet();
    let items;
    if (mode === "exam") { const num = pickNum(o.ap, 3), mc = (o.ap ? shuffle(pool({ ap: o.ap })) : verteilt(pool({}), M.n)).slice(0, M.n - num.length).map((it) => mkMC(it)); items = shuffle([...mc, ...num]); }
    else if (mode === "faellig") { const f = faellige(o); if (!f.length) return toast("Heute ist nichts mehr zu wiederholen. Stark!"); items = f.slice(0, M.n).map((it) => mkMC(it)); }
    else if (mode === "schwach") { const g = schwache(o); if (!g.length) return sheet(`<h3>Noch keine Schwächen gefunden</h3><p>Dafür brauche ich mindestens fünf Antworten in einem Bereich. Starte erst eine gemischte Runde.</p><button class="btn" id="swMix">Gemischte Runde</button><button class="btn ghost" data-close>Schließen</button>`, () => ($("swMix").onclick = () => { closeSheet(); startMode("mix", o); })); items = shuffle(g.flatMap((x) => pickWeighted(x.it, Math.ceil(M.n / g.length)))).slice(0, M.n).map((it) => mkMC(it)); }
    else if (mode === "rechnen") { items = pickNum(o.ap, M.n); if (!items.length) return toast("Für diese Auswahl gibt es noch keine Rechenaufgaben"); }
    else if (mode === "duel") { const rnd = mulberry(o.seed); const ap = o.seed % 10; items = shuffle(ALLF.filter((it) => inAP(it, ap > 2 ? 0 : ap)), rnd).slice(0, M.n).map((it) => mkMC(it, rnd)); o.ap = ap; }
    else if (mode === "zettel") items = shuffle((o.qs || []).map((q) => { const k = shuffle(q.opts.map((_, i) => i)); return { ...q, opts: k.map((i) => q.opts[i]), correct: k.indexOf(q.correct), src: o.name || "Mein Lernzettel" }; }));
    else if (mode === "match") items = Array.from({ length: M.n }, mkMatch);
    else if (mode === "formula") items = Array.from({ length: M.n }, mkFormula);
    else if (mode === "tf") items = pickWeighted(pool(o), M.n).map(mkTF);
    else if (mode === "wrong") { const p = pool({ ap: o.ap, ber: o.ber, wrong: true }); if (!p.length) return toast("Keine offenen Fehler – stark! 💪"); items = shuffle(p).slice(0, M.n).map((it) => mkMC(it)); }
    else if (mode === "blitz") items = pickWeighted(pool(o), 80).map((it, k) => (k % 3 === 2 ? mkTF(it) : mkMC(it)));
    else if (mode === "mix") { const due = faellige(o).slice(0, 5), hat = new Set(due.map((x) => kOf(x.t, x.i))), base = shuffle([...due, ...pickWeighted(pool(o).filter((x) => !hat.has(kOf(x.t, x.i))), M.n - due.length)]); items = base.map((it, k) => (k % 4 === 1 ? mkTF(it) : mkMC(it))); if (W.formeln.length) items.splice(4, 0, mkFormula()); if (W.begriffe.length > 4) items.splice(8, 0, mkMatch()); const num = pickNum(o.ap, 1); if (num.length) items.splice(6, 0, num[0]); }
    else items = pickWeighted(pool(o), o.n || M.n).map((it) => mkMC(it));
    if (!items.length) return toast("Keine Fragen gefunden");
    run = { mode, o, items, pos: 0, ok: 0, xp: 0, combo: 0, maxCombo: 0, wrong: [], answered: false, t0: Date.now(), end: mode === "blitz" ? Date.now() + 60000 : mode === "exam" ? Date.now() + M.min * 60000 : 0 };
    if (mode === "exam") { run.ans = []; run.mark = []; pruefSpeichern(); }
    show("quiz"); renderQ();
    if (run.end) { stopTimer(); timerI = setInterval(tick, 250); }
  }
  function limitSheet() { sheet(`<h3>Gratis-Limit erreicht</h3><p>Du hast heute schon ${CFG.freeDailyLimit || 25} Fragen beantwortet – stark! Morgen geht's weiter, oder du holst dir Pro für unbegrenztes Lernen.</p><button class="btn gold" id="lPro">Pro ansehen</button><button class="btn ghost" data-close>Morgen weiter</button>`, () => ($("lPro").onclick = proSheet)); }
  function tick() { if (!run || !run.end) return; const ms = Math.max(0, run.end - Date.now()); const el = $("qTimer"); if (el) { const s = Math.ceil(ms / 1000); el.textContent = run.mode === "blitz" ? s + " s" : Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); el.classList.toggle("warn", ms < (run.mode === "blitz" ? 10000 : 120000)); } if (ms <= 0) { stopTimer(); if (run.mode === "exam") { toast("Die Zeit ist um."); closeSheet(); abgeben(); } else finish(); } }

  const LUPE = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5M10.500 8v5M8 10.500h5"/></svg>';
  function qHead() {
    const M = MODES[run.mode], blitz = run.mode === "blitz", N = run.items.length;
    const segs = blitz ? "" : N <= 25 ? `<div class="qSegs">${run.items.map((_, k) => `<i class="${run.ans ? `${run.ans[k] ? "done" : ""}${k === run.pos ? " cur" : ""}${run.mark[k] ? " mk" : ""}` : k < run.pos ? (run.res && run.res[k] === false && run.mode !== "exam" ? "no" : "done") : k === run.pos ? "cur" : ""}"></i>`).join("")}</div>` : bar((run.pos / N) * 100);
    const right = run.end ? `<span class="timer" id="qTimer"></span>` : `<span class="combo ${run.combo >= 3 ? "on" : ""}">${run.combo >= 3 ? "Kombo ×" + run.combo : ""}</span>`;
    return `<div class="qTop"><button class="iconBtn" id="qX" aria-label="Beenden">${ICON.x}</button><div class="qProg"><div class="qLbl"><b>${run.ans ? "Prüfung" : M.t}${run.o.ap ? " · AP" + run.o.ap : ""}</b>${blitz ? `<span>${run.ok} richtig</span>` : run.ans ? `<button class="link qUeb" id="qUeb" aria-label="Aufgabe ${run.pos + 1} von ${N}, Übersicht öffnen">${run.pos + 1} von ${N} ▾</button>` : `<span>Frage ${run.pos + 1} von ${N}</span>`}</div>${segs}</div>${right}${VOR && !blitz ? `<button class="iconBtn vor${S.vor ? " on" : ""}" id="qVor" aria-label="Vorlesen" aria-pressed="${!!S.vor}">${LAUT}</button>` : ""}</div>`;
  }
  // Lösungsbild (img/l/<thema>-<nr>.svg): dieselbe Zeichnung mit eingetragener Lösung
  const loesBild = (it) => (it.t && /\.svg$/.test(it.img || "") ? `img/l/${it.t.id}-${it.i}.svg` : "");
  function zeigLoesung(v, it) {
    const f = v.querySelector(".qImg"), src = loesBild(it); if (!f || !src) return;
    const n = new Image(); n.onload = () => { const b = f.querySelector("img"); if (!b) return; b.src = src; b.alt = "Bild mit eingetragener Lösung"; f.classList.add("loes"); f.insertAdjacentHTML("beforeend", `<em class="loesTag">Lösung</em>`); }; n.src = src;
  }
  // Bild zur Frage: so weit verkleinern, dass alle Antworten sichtbar sind; Antippen = groß
  function bildPassend(v) {
    const f = v.querySelector(".qImg"); if (!f) return;
    const l = [...v.querySelectorAll(".qBody .opt")].pop(), ueber = l ? l.getBoundingClientRect().bottom + window.scrollY + 10 - window.innerHeight : 0;
    if (ueber > 0) f.style.height = Math.max(118, f.offsetHeight - ueber) + "px";
    f.onclick = () => { const g = document.createElement("button"); g.className = "bildGross"; g.setAttribute("aria-label", "Bild schließen"); g.append(f.querySelector("img").cloneNode()); g.onclick = () => g.remove(); document.body.append(g); g.focus(); };
  }
  function renderQ() {
    const it = run.items[run.pos], v = $("v-quiz"); run.answered = false;
    if (run.mode !== "exam" && run.mode !== "blitz" && run.mode !== "zettel" && freeLeft() <= 0) { finish(); limitSheet(); return; }
    let body = "";
    const qimg = it.img ? `<figure class="qImg"><img src="${esc(it.img)}" alt="Bild zur Aufgabe" onerror="this.parentNode.remove()" /><i class="lupe">${LUPE}</i></figure>` : "";
    const topic = it.t ? `<div class="qMeta">${badge(it.t.bereich)}<span><small>${esc(BER[it.t.bereich] || "")}</small>${run.mode === "exam" ? "Prüfungsaufgabe" : esc(it.t.titel)}</span>${(ohneAP() ? [] : it.t.ap || []).map((x) => `<i class="apTag a${x}">AP${x}</i>`).join("")}</div>` : "";
    if (it.type === "mc" || it.type === "formula") body = `${topic}${qimg}${it.type === "formula" ? `<div class="qKind">Formel-Check</div>` : ""}<h2 class="qText">${esc(it.type === "formula" ? "Welche Formel gehört zu: " + it.q + "?" : it.q)}</h2>
      <div class="opts">${it.opts.map((x, k) => `<button class="opt${it.type === "formula" ? " mono" : ""}" data-k="${k}"><span class="ol">${"ABCDE"[k]}</span><span>${esc(x)}</span></button>`).join("")}</div>`;
    else if (it.type === "tf") body = `${topic}${qimg}<div class="qKind">Richtig oder falsch?</div><p class="qSmall">${esc(it.q)}</p><div class="claim">${esc(it.claim)}</div>
      <div class="tfBtns"><button class="opt tfN" data-tf="0">${ICON.x}<span>Falsch</span></button><button class="opt tfY" data-tf="1">${ICON.check}<span>Richtig</span></button></div>`;
    else if (it.type === "num") body = `<div class="qMeta">${badge(it.ber)}<span><small>${esc(BER[it.ber])}</small>${esc(it.t2)}</span></div><h2 class="qText">${esc(it.q)}</h2>
      <form class="numF" id="numF"><label for="numI">Dein Ergebnis</label><span class="numB"><button type="button" class="vz" id="numV" aria-label="Vorzeichen wechseln">±</button><input id="numI" inputmode="decimal" autocomplete="off" maxlength="14" enterkeyhint="done" placeholder="Zahl eingeben" value="${esc((run.ans && run.ans[run.pos] && run.ans[run.pos].roh) || "")}" /><i>${esc(it.e)}</i></span>${run.ans ? "" : `<button class="btn" id="numOk">Prüfen</button>`}</form><div class="numT">${run.ans ? "" : `<button class="link" id="numH">Formel zeigen</button>`}<small class="muted">Rechne mit dem Taschenrechner und runde erst am Schluss.</small></div>`;
    else if (it.type === "match") body = `<div class="qKind">Zuordnen</div><h2 class="qText">Tippe einen Begriff und dann die passende Erklärung.</h2>
      <div class="match"><div class="mL">${it.pairs.map((p) => `<button class="mB" data-l="${p.id}">${esc(p.w)}</button>`).join("")}</div><div class="mR">${it.right.map((id) => `<button class="mD" data-r="${id}">${esc(it.pairs[id].d)}</button>`).join("")}</div></div>`;
    v.innerHTML = qHead() + `<div class="qBody">${body}</div><div class="qFoot" id="qFoot"></div>`;
    if (run.ans) pruefFuss(v, it);
    bildPassend(v); if (run.mode !== "exam" && run.mode !== "blitz" && loesBild(it)) new Image().src = loesBild(it);
    if (it.type === "num") numBind(it);
    $("qX").onclick = run.ans ? pruefEnde : () => (run.pos > 0 ? sheet(`<h3>Runde beenden?</h3><p>Bisher beantwortete Fragen bleiben gespeichert.</p><button class="btn" id="qEnd">Beenden</button><button class="btn ghost" data-close>Weiter spielen</button>`, () => ($("qEnd").onclick = () => { closeSheet(); finish(); })) : (stopTimer(), (run = null), go("home")));
    if (run.end) tick();
    if ($("qVor")) $("qVor").onclick = () => { S.vor = !S.vor; save(); $("qVor").classList.toggle("on", S.vor); $("qVor").setAttribute("aria-pressed", S.vor); if (S.vor) { if (!run.answered) liesFrage(it); else sprich("Vorlesen ist an."); } else still(); };
    if (S.vor && run.mode !== "blitz") liesFrage(it); else still();
    v.querySelectorAll("[data-k]").forEach((b) => (b.onclick = run.ans ? () => { const k = +b.dataset.k, alt = run.ans[run.pos]; run.ans[run.pos] = alt && alt.k === k ? null : { k, ok: k === it.correct }; pruefSpeichern(); pruefFuss(v, it); } : () => answer(+b.dataset.k === it.correct, b, +b.dataset.k)));
    v.querySelectorAll("[data-tf]").forEach((b) => (b.onclick = () => answer((b.dataset.tf === "1") === it.truth, b)));
    if (it.type === "match") setupMatch(it);
  }
  // Rechenaufgabe: Eingabe prüfen, typische Fehler erkennen, Rechenweg zeigen
  function numBind(it) {
    const i = $("numI"), wert = () => K.lesarten(i.value);
    $("numV").onclick = () => { i.value = /^\s*[-−]/.test(i.value) ? i.value.replace(/^\s*[-−]/, "") : "-" + i.value; i.dispatchEvent(new Event("input")); i.focus(); };
    if (run.ans) { i.oninput = () => { const l = wert(); run.ans[run.pos] = i.value.trim() ? { roh: i.value.trim(), ok: l.length > 0 && RE.pruefe(it, l).ok } : null; pruefSpeichern(); pruefFuss($("v-quiz"), it); }; $("numF").onsubmit = (e) => { e.preventDefault(); i.blur(); }; return; }
    if (matchMedia("(hover: hover) and (pointer: fine)").matches) i.focus({ preventScroll: true });
    $("numH").onclick = () => { $("numH").outerHTML = `<code class="numC">${esc(it.formel)}</code>`; };
    $("numF").onsubmit = (e) => { e.preventDefault(); if (run.answered) return; const l = wert(); if (!l.length) return toast("Bitte gib eine Zahl ein, z. B. 12,5"); it.roh = i.value.trim(); const p = RE.pruefe(it, l); it.tipp = p.tipp; i.disabled = true; $("numV").disabled = true; $("numOk").classList.add("hidden"); i.parentNode.classList.add(p.ok ? "ok" : "no"); i.blur(); answer(p.ok, null, null); };
  }
  const wegHTML = (it) => `<div class="weg"><code>${esc(it.formel)}</code><ol>${it.weg.map((x) => `<li>${esc(x)}</li>`).join("")}</ol></div>`;

  // ---------- Prüfungsmodus: blättern, markieren, nachschlagen, abgeben, nach Unterbrechung fortsetzen ----------
  const PKEY = "dtw-pruefung";
  function pruefSpeichern() { if (!run || !run.ans) return; try { localStorage.setItem(PKEY, JSON.stringify({ v: META.version, ap: run.o.ap || 0, beruf: S.beruf, t0: run.t0, end: run.end, pos: run.pos, ans: run.ans, mark: run.mark, items: run.items.map((it) => (it.type === "num" ? { n: it.id, s: it.seed } : { t: it.t.id, i: it.i, o: it.ord })) })); } catch (e) {} }
  function pruefLaden() { let p = null; try { p = JSON.parse(localStorage.getItem(PKEY) || "null"); } catch (e) {} if (p && (p.v !== META.version || p.beruf !== S.beruf || p.end < Date.now())) { localStorage.removeItem(PKEY); p = null; } return p; }
  function pruefWeiter() {
    const p = pruefLaden(); if (!p) { toast("Die Zeit dieser Prüfung ist abgelaufen."); return renderExam(); }
    const items = p.items.map((x) => { if (x.n) return RE.baue(x.n, x.s); const t = TA.find((y) => y.id === x.t), f = t.fragen[x.i]; return { type: "mc", t, i: x.i, key: kOf(t, x.i), q: f.q, opts: x.o.map((k) => f.a[k]), correct: x.o.indexOf(f.r), ord: x.o, e: f.e, img: f.img }; });
    run = { mode: "exam", o: { ap: p.ap }, items, pos: p.pos, ok: 0, xp: 0, combo: 0, maxCombo: 0, wrong: [], answered: false, t0: p.t0, end: p.end, ans: p.ans, mark: p.mark }; show("quiz"); renderQ(); stopTimer(); timerI = setInterval(tick, 250);
  }
  function geheZu(p) { if (!run || p < 0 || p >= run.items.length) return; run.pos = p; pruefSpeichern(); renderQ(); window.scrollTo(0, 0); }
  function pruefFuss(v, it) {
    const a = run.ans[run.pos], P = run.pos, letzte = P === run.items.length - 1; v.querySelectorAll("[data-k]").forEach((b) => { const on = !!a && a.k === +b.dataset.k; b.classList.toggle("picked", on); b.setAttribute("aria-pressed", on); });
    const s = v.querySelectorAll(".qSegs i")[P]; if (s) { s.classList.toggle("done", !!a); s.classList.toggle("mk", !!run.mark[P]); }
    if (!$("pV")) { $("qFoot").innerHTML = `<div class="prF"><button class="iconBtn" id="pZ" aria-label="Vorige Aufgabe" ${P ? "" : "disabled"}>${ICON.back}</button><button class="prB" id="pM"></button><button class="prB" id="pF">${ICON.fx}<span>Formeln</span></button><button class="btn" id="pV">${letzte ? "Abgeben" : "Weiter"}</button></div>`; $("qFoot").classList.add("on", "pr");
      $("pZ").onclick = () => geheZu(P - 1); $("pV").onclick = () => (letzte ? uebersicht() : geheZu(P + 1)); $("pF").onclick = () => spickzettel(it.t ? it.t.bereich : it.ber); $("pM").onclick = () => { run.mark[P] = !run.mark[P]; pruefSpeichern(); pruefFuss(v, it); }; $("qUeb").onclick = uebersicht; }
    $("pM").innerHTML = `${ICON.flag}<span>${run.mark[P] ? "Markiert" : "Markieren"}</span>`; $("pM").classList.toggle("on", !!run.mark[P]); $("pM").setAttribute("aria-pressed", !!run.mark[P]);
  }
  function uebersicht() {
    const offen = run.items.filter((_, k) => !run.ans[k]).length, mk = run.mark.filter(Boolean).length;
    sheet(`<h3>Übersicht</h3><p>${offen ? `<b>${offen}</b> ${offen === 1 ? "Aufgabe ist" : "Aufgaben sind"} noch offen.` : "Alle Aufgaben sind beantwortet."}${mk ? ` <b>${mk}</b> markiert.` : ""}</p><div class="ueG">${run.items.map((_, k) => `<button data-g="${k}" class="${run.ans[k] ? "done" : ""}${run.mark[k] ? " mk" : ""}${k === run.pos ? " cur" : ""}" aria-label="Aufgabe ${k + 1}, ${run.ans[k] ? "beantwortet" : "offen"}${run.mark[k] ? ", markiert" : ""}">${k + 1}</button>`).join("")}</div><button class="btn" id="uAb">Abgeben und auswerten</button><button class="btn ghost" data-close>Weiter arbeiten</button>`, () => {
      $("sheet").querySelectorAll("[data-g]").forEach((b) => (b.onclick = () => { closeSheet(); geheZu(+b.dataset.g); }));
      $("uAb").onclick = () => { if (offen && $("uAb").dataset.sicher !== "1") { $("uAb").dataset.sicher = "1"; $("uAb").textContent = `Trotz ${offen} offener ${offen === 1 ? "Aufgabe" : "Aufgaben"} abgeben`; return; } closeSheet(); abgeben(); };
    });
  }
  function pruefEnde() { sheet(`<h3>Prüfung verlassen?</h3><p>Du kannst sie im Bereich Prüfung fortsetzen. Die Uhr läuft weiter.</p><button class="btn" data-close>Weiter arbeiten</button><button class="btn ghost" id="pSp">Später fortsetzen</button><button class="btn ghost" id="pAb">Jetzt abgeben</button>`, () => { $("pSp").onclick = () => { pruefSpeichern(); closeSheet(); stopTimer(); run = null; go("exam"); }; $("pAb").onclick = () => { closeSheet(); uebersicht(); }; }); }
  function abgeben() {
    if (!run || !run.ans) return; localStorage.removeItem(PKEY); run.res = [];
    run.items.forEach((it, k) => { const a = run.ans[k]; if (a) record(it, a.ok); if (a && a.roh != null) it.roh = a.roh; run.res[k] = !!(a && a.ok); if (a && a.ok) run.ok++; else run.wrong.push({ it, k: a ? a.k : null, leer: !a }); });
    finish();
  }
  // Formel-Spickzettel: zuerst die Formeln aus dem Bereich der Aufgabe
  function spickzettel(ber) {
    const da = new Set(), l = W.formeln.filter((x) => !da.has(x.f) && da.add(x.f)).map((x) => ({ x, n: ((TA.find((t) => t.id === x.thema) || {}).bereich === ber ? 0 : 1) })).sort((a, b) => a.n - b.n).map((y) => y.x);
    const li = (q) => { const f = l.filter((x) => !q || (x.t + x.f + x.n).toLowerCase().includes(q)); return f.length ? f.slice(0, 40).map((x) => `<div class="card fm"><b>${esc(x.t)}</b><code>${esc(x.f)}</code><small>${esc(x.n)}</small></div>`).join("") : `<p class="muted">Dazu gibt es keine Formel.</p>`; };
    sheet(`<div class="spH"><h3>Formeln</h3><button class="iconBtn" data-close aria-label="Schließen">${ICON.x}</button></div><input class="search" id="spS" type="search" placeholder="Suchen: z. B. Drehmoment" aria-label="Formel suchen" /><div class="spL" id="spL">${li("")}</div>`, () => { $("spS").oninput = (e) => { $("spL").innerHTML = li(e.target.value.trim().toLowerCase()); }; });
  }

  function setupMatch(it) {
    let sel = null, done = 0, errs = 0; const v = $("v-quiz");
    v.querySelectorAll(".mB").forEach((b) => (b.onclick = () => { if (b.classList.contains("ok")) return; v.querySelectorAll(".mB").forEach((x) => x.classList.remove("sel")); b.classList.add("sel"); sel = +b.dataset.l; }));
    v.querySelectorAll(".mD").forEach((d) => (d.onclick = () => {
      if (sel === null || d.classList.contains("ok")) return; const L = v.querySelector(`.mB[data-l="${sel}"]`);
      if (+d.dataset.r === sel) { L.classList.remove("sel"); L.classList.add("ok"); d.classList.add("ok"); done++; sound("ok"); gain(4); sel = null; if (done === it.pairs.length) answer(errs === 0, null, null, true); }
      else { errs++; d.classList.add("no"); L.classList.add("no"); sound("no"); vib(40); setTimeout(() => { d.classList.remove("no"); L.classList.remove("no"); }, 400); }
    }));
  }
  function record(it, ok) {
    rollDay(); if (!it.src) S.day.n++; if (ok) S.day.ok++; if (!S.days.includes(today())) S.days.push(today());
    if (it.key) S.q[it.key] = K.lerne(S.q[it.key], ok, { heute: heuteNr(), geraten: it.type === "tf" });
    const h = (S.hist = S.hist || {}), hd = (h[today()] = h[today()] || [0, 0]); hd[0]++; if (ok) hd[1]++;
    award("first"); const s = streak(); if (s >= 3) award("streak3"); if (s >= 7) award("streak7");
    let c = 0; Object.values(S.q).forEach((r) => (c += r.c)); if (c >= 100) award("c100"); if (c >= 500) award("c500");
    if (S.day.ok === (S.goal || 20)) { toast(`📅 Tagesziel geschafft: +50 XP`); gain(50); confetti(80); }
    save();
  }
  function answer(ok, btn, k, isMatch) {
    if (run.answered) return; run.answered = true; const it = run.items[run.pos], v = $("v-quiz");
    record(it, ok);
    (run.res = run.res || [])[run.pos] = ok; if (run.o.plan) planZaehl();
    if (ok) { run.ok++; run.combo++; run.maxCombo = Math.max(run.maxCombo, run.combo); if (run.combo >= 10) award("combo10"); } else { run.combo = 0; run.wrong.push({ it, k }); }
    {
      const base = it.type === "num" ? 12 : it.type === "tf" ? 6 : it.type === "formula" ? 8 : it.type === "match" ? 6 : 10; if (ok) gain(base + (run.combo >= 3 ? 5 : 0) + (run.mode === "blitz" ? 2 : 0));
      sound(ok ? "ok" : "no"); if (!ok) vib(60);
      // Auflösung zeigen
      v.querySelectorAll(".opt").forEach((b) => (b.disabled = true));
      if (it.type === "mc" || it.type === "formula") { v.querySelectorAll("[data-k]").forEach((b) => { if (+b.dataset.k === it.correct) b.classList.add("ok"); }); if (!ok && btn) btn.classList.add("no"); }
      if (it.type === "tf") { btn.classList.add(ok ? "ok" : "no"); }
      if (btn) { const p = document.createElement("span"); p.className = "xpPop"; p.textContent = ok ? "+" + (it.type === "tf" ? 6 : it.type === "formula" ? 8 : 10) + " XP" : ""; btn.appendChild(p); }
      const combo = v.querySelector(".combo"); if (combo) { combo.textContent = run.combo >= 3 ? "Kombo ×" + run.combo : ""; combo.classList.toggle("on", run.combo >= 3); }
    }
    if (run.mode === "blitz") { setTimeout(next, ok ? 350 : 900); return; }
    zeigLoesung(v, it);
    const exp = it.type === "num" ? `${ok ? "" : it.tipp ? `<b class="tippF">${esc(it.tipp)}</b>` : ""}Ergebnis: <b>${esc(it.loes)}</b>` : it.type === "tf" ? `${it.truth ? "Stimmt." : "Stimmt nicht."} Richtig ist: <b>${esc(it.right)}</b>. ${esc(it.e)}` : it.type === "match" ? (ok ? "Alles fehlerfrei zugeordnet!" : "Geschafft – mit kleinen Umwegen.") : esc(it.e);
    const rightTxt = !ok && (it.type === "mc" || it.type === "formula") ? `<span class="expR">Richtig: <b>${"ABCDE"[it.correct]}</b></span>` : "";
    $("qFoot").innerHTML = `<div class="expP ${ok ? "ok" : "no"}"><div class="expH"><span class="expI">${ok ? ICON.check : ICON.x}</span><b>${ok ? "Richtig" : "Leider falsch"}</b>${rightTxt}</div><p>${exp}</p>${it.type === "num" ? wegHTML(it) : ""}${it.t ? `<a class="repL" href="mailto:lernweltdtw@gmail.com?subject=${encodeURIComponent("Fehler in Frage " + it.t.id + "/" + (it.t.fragen[it.i] && it.t.fragen[it.i].k != null ? it.t.fragen[it.i].k : it.i))}&body=${encodeURIComponent("Frage: " + (it.q || "") + "\n\nWas ist falsch?\n")}">Fehler in dieser Frage melden</a>` : ""}<button class="btn" id="qNext">${run.pos + 1 < run.items.length ? "Weiter" : "Zum Ergebnis"}</button></div>`;
    $("qFoot").classList.add("on"); if (S.vor) sprich((ok ? "Richtig. " : "Leider falsch. " + (it.opts ? "Richtig ist: " + it.opts[it.correct] + ". " : "")) + exp.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"'));
    $("qNext").onclick = next; $("qNext").focus();
  }
  function next() { if (!run) return; run.pos++; if (run.pos < run.items.length) renderQ(); else finish(); }

  function meiRes(r, pct) {
    if (r.mode === "exam") return pct >= 50 ? ["cheer", "<b>Bestanden!</b>"] : ["think", "<b>Noch nicht bestanden.</b><p>Schau dir unten die Fehler an.</p>"];
    if (r.mode === "blitz") return [r.ok >= 10 ? "cheer" : "thumb", `<b>${r.ok >= 10 ? "Starkes Tempo!" : "Gut geübt."}</b>`];
    return pct >= 90 ? ["cheer", "<b>Hervorragend!</b>"] : pct >= 70 ? ["thumb", "<b>Sehr gut.</b><p>Du bist auf Kurs.</p>"] : pct >= 50 ? ["thumb", "<b>Gut, weiter so.</b>"] : ["explain", "<b>Dranbleiben.</b><p>Unten erkläre ich dir die Fehler.</p>"];
  }
  function finish() {
    stopTimer(); if (!run) return go("home"); const r = run; run = null;
    const answered = r.mode === "exam" ? r.items.length : (r.res || []).filter((x) => x !== undefined).length, total = r.mode === "exam" ? r.items.length : answered;
    const pct = total ? Math.round((100 * r.ok) / total) : 0; let extra = "", head;
    const M = MODES[r.mode], wrongN = r.wrong.length;
    if (r.mode === "exam") { const pts = pct; const g = gradeOf(pts); S.exams.push({ ap: r.o.ap || 0, p: pts, d: today() }); save(); const eg = r.ok * 8 + (pts >= 50 ? 50 : 0); gain(eg); r.xp += eg; if (pts >= 50) award("exam"); if (pts >= 92) award("exam1");
      head = `<span class="kicker">Prüfungssimulation · ${apName(r.o.ap)}</span><div class="grade g${g[1]}"><b>${g[1]}</b><span>${g[2]}</span></div><h2 class="resT">${pts} von 100 Punkten</h2>`; if (pts >= 50) confetti(160);
      const jb = Object.entries(K.jeBereich(r.items.map((it, k) => ({ ber: it.t ? it.t.bereich : it.ber, ok: r.res[k] })))).map(([k, [a, b]]) => ({ k, a, b, p: Math.round((100 * a) / b) })).sort((x, y) => x.p - y.p || y.b - x.b);
      extra = `<div class="card"><b>Auswertung nach Bereichen</b>${jb.map((x) => `<div class="stRow aw"><span>${x.k} · ${BER[x.k]}</span>${bar(x.p, x.p >= 80 ? "green" : x.p < 50 ? "red" : "")}<em>${x.a} / ${x.b}</em></div>`).join("")}${jb[0].p < 100 && pool({ ber: jb[0].k }).length ? `<button class="btn sm awB" id="rBer" data-b="${jb[0].k}">${ICON.play} ${BER[jb[0].k]} üben</button>` : ""}</div>`; }
    else if (r.mode === "blitz") { const nb = r.ok > S.best.blitz; if (nb) { S.best.blitz = r.ok; save(); } if (r.ok >= 20) award("blitz20");
      head = `<span class="kicker">Blitzrunde</span><div class="bigNum">${r.ok}</div><h2 class="resT">richtig in 60 Sekunden</h2><p class="muted">${nb ? "Neuer Rekord!" : "Rekord: " + S.best.blitz} · beste Kombo ${r.maxCombo}</p>`; if (nb) confetti(120); }
    else { head = `<span class="kicker">${esc(M.t)}${r.o.ap ? " · AP" + r.o.ap : ""}</span><div class="resRing">${ring(pct, 140, 11, pct >= 50 ? "var(--ok)" : "var(--no)", `<b>${pct}%</b><small>${r.ok} von ${total}</small>`)}</div>`; if (pct === 100) confetti(120); }
    if (r.mode === "duel") {
      const link = duelLink(r.o.seed, r.ok); const opp = r.o.opp;
      if (opp) { const win = r.ok > opp.s, tie = r.ok === opp.s; extra = `<div class="card duelRes"><b>${win ? "Du gewinnst!" : tie ? "Unentschieden" : esc(opp.n) + " gewinnt"}</b><p>Du: ${r.ok}/10 · ${esc(opp.n)}: ${opp.s}/10</p></div>`; if (win) { award("duel"); gain(30); confetti(120); } }
      extra += `<div class="card"><b>Fordere jemanden heraus</b><p class="muted small">Gleiche Fragen, dein Ergebnis (${r.ok}/10) steht im Link.</p><button class="btn" id="dShare">${ICON.link} Duell-Link teilen</button></div>`;
      r.link = link;
    }
    const review = r.wrong.filter((w) => w.it.type !== "match").slice(0, 25).map(({ it, k, leer }) => `<div class="card rev">${it.t ? `<div class="qMeta">${badge(it.t.bereich)}<span><small>${esc(BER[it.t.bereich] || "")}</small>${esc(it.t.titel)}</span></div>` : `<div class="qMeta">${it.type === "num" ? badge(it.ber) : ""}<span>${esc(it.type === "num" ? it.t2 : it.src || "Formel-Check")}</span></div>`}<b>${esc(it.q)}</b>${loesBild(it) ? `<img class="revImg" src="${loesBild(it)}" alt="Bild mit eingetragener Lösung" loading="lazy" onerror="this.remove()" />` : ""}
      ${it.type === "num" ? `<p class="ans no"><i>Deine Antwort</i>${leer ? "keine" : esc(it.roh + " " + it.e)}</p><p class="ans ok"><i>Richtig</i>${esc(it.loes)}</p>${wegHTML(it)}` : it.type === "tf" ? `<p class="ans no"><i>Behauptung</i>${esc(it.claim)} – ${it.truth ? "stimmte" : "stimmte nicht"}</p><p class="ans ok"><i>Richtig</i>${esc(it.right)}</p>` : `${k != null ? `<p class="ans no"><i>Deine Antwort</i>${esc(it.opts[k])}</p>` : `<p class="ans no"><i>Deine Antwort</i>keine</p>`}<p class="ans ok"><i>Richtig</i>${esc(it.opts[it.correct])}</p>`}${it.type === "num" ? "" : `<p class="muted small">${esc(it.e)}</p>`}</div>`).join("");
    const L = levelOf(S.xp), a = lvlXP(L), b = lvlXP(L + 1), time = Math.round((Date.now() - r.t0) / 1000);
    $("v-result").innerHTML = `<div class="resTop"><button class="iconBtn" id="rX" aria-label="Schließen">${ICON.x}</button></div><div class="resHead">${head}</div>${meiRow(...meiRes(r, pct))}
      <div class="card resStats"><div><b class="okA">${r.ok}</b><small>richtig</small></div><div><b class="noA">${wrongN}</b><small>falsch</small></div><div><b>${Math.floor(time / 60)}:${String(time % 60).padStart(2, "0")}</b><small>Minuten</small></div><div><b>+${r.xp}</b><small>XP</small></div></div>
      <div class="lvlLine"><span>Level ${L}</span>${bar(((S.xp - a) / (b - a)) * 100)}<span>${L + 1}</span></div>
      ${extra}
      <button class="btn" id="rAgain">${ICON.redo} Nochmal</button>${wrongN && r.mode !== "match" && r.mode !== "formula" && r.mode !== "rechnen" ? `<button class="btn ghost" id="rWrong">Fehler wiederholen (${pool({ ap: r.o.ap, wrong: true }).length})</button>` : ""}<button class="btn ghost" id="rPause">${ICON.prop} Kurze Lernpause</button><button class="btn ghost" id="rHome">Zur Startseite</button>
      ${review ? `<h3 class="sec">Deine Fehler – kurz erklärt</h3>${review}` : ""}`;
    show("result"); window.scrollTo(0, 0);
    $("rAgain").onclick = () => startMode(r.mode, r.mode === "duel" ? { seed: ((Math.random() * 1e9) | 0) * 10 + (r.o.ap || 0) } : r.o);
    $("rPause").onclick = lernpause;
    $("rHome").onclick = () => go("home"); $("rX").onclick = () => go("home");
    if ($("rWrong")) $("rWrong").onclick = () => startMode("wrong", { ap: r.o.ap });
    if ($("rBer")) $("rBer").onclick = () => startMode("train", { ber: $("rBer").dataset.b, ap: r.o.ap });
    const ds = $("dShare"); if (ds) ds.onclick = async () => { const txt = `⚔️ DTW-Duell: Ich habe ${r.ok}/10 Prüfungsfragen geschafft. Schaffst du mehr?`; try { if (navigator.share) await navigator.share({ title: "DTW-Duell", text: txt, url: r.link }); else { await navigator.clipboard.writeText(txt + " " + r.link); toast("Link kopiert"); } } catch (e) {} };
    if (ON.enabled && ON.user) ON.sync(syncData());
    renderTop();
  }

  // ---------------- Start, Duell-Link, Onboarding ----------------
  function checkDuelHash() {
    const m = location.hash.match(/^#duel=(\d+)&n=([^&]*)&s=(\d+)/); if (!m) return false;
    const seed = +m[1], opp = { n: decodeURIComponent(m[2]).slice(0, 20), s: Math.min(10, +m[3]) }; history.replaceState(null, "", location.pathname + location.search);
    sheet(`<h3>⚔️ ${esc(opp.n)} fordert dich heraus!</h3><p>${esc(opp.n)} hat <b>${opp.s} von 10</b> Fragen richtig. Du bekommst genau dieselben Fragen – schaffst du mehr?</p><button class="btn" id="dAcc">${ICON.play} Duell annehmen</button><button class="btn ghost" data-close>Später</button>`,
      () => ($("dAcc").onclick = () => { closeSheet(); startMode("duel", { seed, opp }); }));
    return true;
  }
  // ---------------- START-BILDSCHIRM: Beruf zuerst ----------------
  let obStep = 1, obMode = "onb";
  function berufSheet() { obMode = "change"; obStep = 1; renderStart(); show("start"); }
  function onboarding() { obMode = "onb"; obStep = 1; renderStart(); show("start"); }
  function renderStart() {
    const v = $("v-start"), change = obMode === "change";
    const head = `<div class="obTop"><img src="dtw-logo.jpg" alt="" /><div><b>DTW Prüfungstrainer</b><small>Abschlussprüfung und Technikerschule</small></div>${change ? `<button class="iconBtn" id="obX" aria-label="Schließen">${ICON.x}</button>` : ""}</div>`;
    if (obStep === 1) {
      v.innerHTML = `${head}<div class="obBody">${change ? `<h1 class="obH">Beruf ändern</h1><p class="lead">Dein Fortschritt bleibt erhalten.</p>` : meiRow("wave", "<b>Hallo, ich bin der DTW Meister!</b><h1>Was lernst du?</h1>", "ob")}${berufPick("obB")}</div>`;
      v.querySelectorAll("[data-bf]").forEach((b) => (b.onclick = () => {
        setBeruf(b.dataset.bf);
        if (change) { renderTop(); go("home"); toast(`${ALL.length} Fragen für ${berufName(S.beruf)}`); } else if (ohneAP()) { S.onb = true; save(); renderTop(); go("home"); if (!S.tour) tour(); } else { obStep = 2; renderStart(); window.scrollTo(0, 0); }
      }));
      if ($("obX")) $("obX").onclick = () => go("home");
      return;
    }
    v.innerHTML = `${head}<div class="obBody">${meiRow("explain", "<h1>Welche Prüfung steht an?</h1>", "ob")}
      <div class="obSel"><span class="bIc">${berufIcon(S.beruf)}</span><span><small>Dein Beruf</small><b>${esc(berufName(S.beruf))}</b></span><button class="link" id="obBack">Ändern</button></div>
      <div class="apPick">${[[1, "Teil 1", "AP1 · Grundlagen: Fertigen, Prüfen, Werkstoffe, Sicherheit"], [2, "Teil 2", "AP2 · Instandhaltung, Steuerung, Berechnung, Fachthemen"], [0, "Beide Teile", "Alles üben, was zu deinem Beruf gehört"]].map(([k, t, d]) => `<button data-of="${k}" class="apOpt${S.focus === k ? " on" : ""}"><b>${t}</b><small>${d}</small></button>`).join("")}</div>
      <label class="fl">Spitzname <span>(optional, für Duelle)</span><input class="search" id="oName" maxlength="20" value="${esc(S.name)}" /></label>
      <button class="btn" id="oGo">Training starten</button><p class="foot">${ALL.length} Fragen für ${esc(berufName(S.beruf))}</p></div>`;
    v.querySelectorAll("[data-of]").forEach((b) => (b.onclick = () => { S.focus = +b.dataset.of; v.querySelectorAll("[data-of]").forEach((x) => x.classList.toggle("on", x === b)); }));
    $("obBack").onclick = () => { obStep = 1; renderStart(); };
    $("oGo").onclick = () => { S.name = $("oName").value.trim().slice(0, 20); S.onb = true; save(); go("home"); if (!S.tour) tour(); };
  }
  applyTheme(); renderTop();
  if (!S.onb || S.beruf === undefined) { if (S.onb) S.focus = S.focus || 0; onboarding(); if (S.onb) obStep = 1; } else { renderHome(); show("home"); }
  checkDuelHash(); klasseHash();
  if (S.migrated) { toast("Dein bisheriger Fortschritt wurde übernommen ✓"); delete S.migrated; save(); }
  ON.onChange(() => { renderTop(); if (cur === "me") renderMe(); if (cur === "home") renderHome(); if (cur === "scan" && scan.step === "start") renderScan(); });
  if (ON.enabled) ON.init().then(() => { if (ON.user) ON.sync(syncData()); renderTop(); klasseFrage(); });
  // ---------------- TASTATUR (Desktop) ----------------
  const tastenHilfe = () => sheet(`<h3>Tastenkürzel</h3><div class="kbd">${[["1 – 5 oder A – E", "Antwort wählen"], ["R / F", "Richtig oder falsch"], ["Enter", "Weiter"], ["← →", "Prüfung: blättern"], ["M", "Prüfung: Aufgabe markieren"], ["U", "Prüfung: Übersicht"], ["Esc", "Schließen oder beenden"], ["?", "Diese Hilfe"]].map(([a, b]) => `<span><kbd>${a}</kbd>${b}</span>`).join("")}</div><button class="btn" data-close>Schließen</button>`);
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing || $("tour") || $("flug")) return; const gross = document.querySelector(".bildGross"), zu = $("modal").classList.contains("hidden"), feld = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
    if (e.key === "Escape") { if (document.querySelector(".talk")) return; if (gross) gross.remove(); else if (!zu) closeSheet(); else if (cur === "quiz" && $("qX")) $("qX").click(); else if (cur === "result") go("home"); return; }
    if (!zu || gross || (feld && !(e.key === "Enter" && run && run.ans))) return;
    if (e.key === "?") { e.preventDefault(); return tastenHilfe(); }
    if (cur !== "quiz" || !run) return; const v = $("v-quiz"), t = e.key.toLowerCase(), it = run.items[run.pos], drueck = (el) => { if (el && !el.disabled) { e.preventDefault(); el.click(); } };
    if (run.ans && t === "arrowleft") return drueck($("pZ")); if (run.ans && t === "arrowright") return void (run.pos < run.items.length - 1 && drueck($("pV"))); if (run.ans && t === "m") return drueck($("pM")); if (run.ans && t === "u") return drueck($("qUeb"));
    if (t === "enter") { if (e.target.tagName === "BUTTON" && !e.target.classList.contains("opt")) return; if (feld) return; return drueck(run.ans ? $("pV") : $("qNext")); }
    if (it.type === "tf") return drueck(v.querySelector({ r: '[data-tf="1"]', f: '[data-tf="0"]', 1: '[data-tf="0"]', 2: '[data-tf="1"]' }[t]));
    const k = "12345".indexOf(t) >= 0 ? "12345".indexOf(t) : "abcde".indexOf(t); if (t.length === 1 && k >= 0) drueck(v.querySelector(`[data-k="${k}"]`));
  });
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    const alt = !!navigator.serviceWorker.controller; navigator.serviceWorker.register("sw.js?v=" + META.version).catch(() => {});
    // Neue Version ist im Hintergrund geladen: anbieten statt ungefragt neu laden
    navigator.serviceWorker.addEventListener("controllerchange", () => { if (!alt || $("neuV")) return; const b = document.createElement("button"); b.id = "neuV"; b.className = "neuV"; b.innerHTML = "Neue Version ist da <b>Neu laden</b>"; b.onclick = () => { if (run && !run.ans) return toast("Beende erst deine Runde."); location.reload(); }; document.body.append(b); });
  }
})();
