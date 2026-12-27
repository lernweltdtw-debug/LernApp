// Lernpause „Flugmeister“ – Spielregeln ohne Anzeige. Wird auch von flugmeister/studio/pruefen.mjs benutzt (prüft, ob jedes Level schaffbar ist).
(() => {
  const H = 720, TOP = 34, FLOOR = 640, G = 1400, FLAP = -430, START = 560;
  // v Tempo · gap Lücke · abst Abstand · n Hindernisse · hub Schrauben fahren auf/ab · press Lücke öffnet/schließt · rad Zahnräder · wind · dunkel
  const LEVELS = [
    { name: "Erster Tag", neu: "Flieg durch 8 Lücken.", v: 170, gap: 250, abst: 330, n: 8, sprung: 110, s: "stahl", halle: "a", ton: "tag" },
    { name: "Lehrwerkstatt", neu: "Die Lücken werden enger.", v: 185, gap: 228, abst: 325, n: 10, sprung: 150, s: "gelb", halle: "a", ton: "tag" },
    { name: "Hubtisch", neu: "Neu: Schrauben fahren auf und ab.", v: 185, gap: 226, abst: 340, n: 11, sprung: 130, hub: 42, s: "stahl", halle: "b", ton: "tag" },
    { name: "Zahnradwerk", neu: "Neu: Zahnräder versperren den Weg.", v: 190, gap: 220, abst: 400, n: 12, sprung: 140, rad: 1, s: "kupfer", halle: "b", ton: "tag" },
    { name: "Gebläse", neu: "Neu: Luftströme drücken dich hoch oder runter.", v: 195, gap: 214, abst: 380, n: 13, sprung: 140, wind: 1, s: "gelb", halle: "b", ton: "abend" },
    { name: "Presse", neu: "Neu: Die Lücken öffnen und schließen sich.", v: 195, gap: 222, abst: 345, n: 14, sprung: 130, press: 25, s: "schwarz", halle: "b", ton: "abend" },
    { name: "Nachtschicht", neu: "Neu: Es ist dunkel. Nur deine Lampe leuchtet.", v: 202, gap: 198, abst: 340, n: 15, sprung: 150, dunkel: 1, s: "stahl", halle: "a", ton: "nacht" },
    { name: "Eilauftrag", neu: "Jetzt wird es richtig schnell.", v: 262, gap: 202, abst: 385, n: 20, sprung: 155, s: "kupfer", halle: "a", ton: "abend" },
    { name: "Doppelschicht", neu: "Hubtisch, Zahnräder und Gebläse zusammen.", v: 215, gap: 198, abst: 390, n: 20, sprung: 140, hub: 36, rad: 0.5, wind: 0.5, s: "gelb", halle: "b", ton: "nacht" },
    { name: "Meisterprüfung", neu: "Alles auf einmal. Viel Erfolg!", v: 232, gap: 190, abst: 395, n: 26, sprung: 150, hub: 34, press: 16, rad: 0.45, wind: 0.45, dunkel: 0.6, s: "schwarz", halle: "b", ton: "nacht" },
  ];
  const rng = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  // Endlos: Werte steigen mit jedem Hindernis
  const endlos = (i) => { const u = Math.min(1, i / 60); return { v: 190, gap: 226 - 40 * u, abst: 390 + 15 * u, sprung: 130 + 25 * u, hub: i > 8 ? 20 + 18 * u : 0, press: i > 22 ? 14 * u : 0, rad: i > 14 ? 0.4 : 0, wind: i > 30 ? 0.35 : 0 }; };
  const STIL = ["stahl", "gelb", "kupfer", "schwarz"];
  function neu(nr, seed, sanft) {   // nr 1–10 = Level, 0 = endlos (Highscore mit sanft = 1, Strecke der Woche ohne)
    const L = nr ? LEVELS[nr - 1] : { name: "Highscore", neu: "Lücke 1 Punkt, Mutter 3 Punkte.", halle: "b", ton: "abend", v: 190 };
    const g = { nr, L, sanft: sanft ? 1 : 0, rnd: rng(seed || 100 + nr * 7), y: 320, v: 0, t: 0, dist: 0, col: [], rad: [], wind: [], i: 0, hy: 330, nx: START, pass: 0, nuts: 0, nutN: 0, ziel: 0, fertig: false };
    if (nr) { while (g.i < L.n) add(g); g.ziel = g.col.at(-1).x + 210; } else for (let k = 0; k < 6; k++) add(g);
    return g;
  }
  function add(g) {
    const P = g.nr ? g.L : endlos(g.i), r = g.rnd, hub = P.hub || 0, x = g.nx, h = P.gap + (g.sanft ? 34 * Math.max(0, 1 - g.i / 12) : 0), lo = TOP + 70 + h / 2 + hub, hi = FLOOR - 70 - h / 2 - hub;
    let y = lo + r() * (hi - lo); if (Math.abs(y - g.hy) < 45) y = g.hy + (r() < 0.5 ? -1 : 1) * (50 + r() * 60); y = Math.max(lo, Math.min(hi, Math.max(g.hy - P.sprung, Math.min(g.hy + P.sprung, y))));
    const c = { x, y, h, hub, w: 0.9 + r() * 0.5, ph: r() * 6.28, press: P.press || 0, s: g.nr ? g.L.s : STIL[Math.floor(g.i / 10) % 4], nut: null, ok: false };
    if (g.i && r() < 0.45) { c.nut = { dx: 0, dy: (r() - 0.5) * h * 0.3, da: true }; g.nutN++; }
    if (g.i) { const mx = x - P.abst / 2, my = (y + g.hy) / 2, q = r();
      if (q < (P.rad || 0)) { const oben = my > (TOP + FLOOR) / 2; g.rad.push({ x: mx, y: oben ? TOP - 12 : FLOOR + 14, r: 92 + r() * 22, d: oben ? 1 : -1 }); }
      else if (q < (P.rad || 0) + (P.wind || 0)) g.wind.push({ x: mx, b: 62, a: (my > 330 ? 1 : -1) * (r() < 0.75 ? 1 : -1) * 620 }); }
    g.col.push(c); g.hy = y; g.i++; g.nx += P.abst;
  }
  const mitte = (c, t) => c.y + c.hub * Math.sin(t * c.w * 1.5 + c.ph), offen = (c, t) => c.h + (c.press ? c.press * Math.sin(t * c.w * 1.9 + c.ph * 2) : 0);
  // Figur: Kopf (r 18) + Körper (r 11), dreht um den Kopf
  const winkel = (v) => Math.max(-0.35, Math.min(0.9, v / 700));
  function treffer(g, extra) {
    const e = extra || 0, a = winkel(g.v), K = [[0, g.y, 17 + e], [-3 * Math.cos(a) - 29 * Math.sin(a), g.y - 3 * Math.sin(a) + 29 * Math.cos(a), 10 + e]];
    if (K[1][1] + K[1][2] > FLOOR || K[0][1] + K[0][2] > FLOOR) return "boden";
    for (const [kx, ky, R] of K) {
      const X = g.dist + kx, box = (l, o, r, u) => { const dx = X - Math.max(l, Math.min(X, r)), dy = ky - Math.max(o, Math.min(ky, u)); return dx * dx + dy * dy < R * R; };
      for (const c of g.col) { if (Math.abs(c.x - X) > 95) continue; const m = mitte(c, g.t), h = offen(c, g.t) / 2, T = m - h, B = m + h;
        if (box(c.x - 53, T - 50, c.x + 53, T - 7) || box(c.x - 42, T - 20, c.x + 42, T) || box(c.x - 32, -900, c.x + 32, T - 50) || box(c.x - 53, B + 7, c.x + 53, B + 50) || box(c.x - 42, B, c.x + 42, B + 20) || box(c.x - 32, B + 50, c.x + 32, 1600)) return c; }
      for (const z of g.rad) if (Math.hypot(z.x - X, z.y - ky) < z.r * 0.96 + R) return z;
    }
    return null;
  }
  const nutPos = (c, t) => mitte(c, t) + c.nut.dy;
  // ein Zeitschritt; gibt Ereignisse zurück
  function schritt(g, d) {
    const ev = [], tempo = g.nr ? g.L.v : 190 - (g.sanft ? 25 * Math.max(0, 1 - g.pass / 12) : 0) + Math.min(70, g.pass * 1.1);
    g.t += d; g.dist += tempo * d; let a = G; for (const w of g.wind) if (Math.abs(w.x - g.dist) < w.b) a += w.a;
    g.v = Math.min(640, g.v + a * d); g.y += g.v * d; if (g.y < TOP + 40) { g.y = TOP + 40; if (g.v < 0) g.v = 0; }
    for (const c of g.col) {
      if (c.nut && c.nut.da && Math.hypot(c.x - g.dist, nutPos(c, g.t) - g.y - 8) < 44) { c.nut.da = false; g.nuts++; ev.push(["nut", c]); }
      if (!c.ok && c.x < g.dist) { c.ok = true; g.pass++; ev.push(["pass", c]); if (!g.nr) add(g); }
    }
    if (g.nr && g.dist > g.ziel && !g.fertig) { g.fertig = true; ev.push(["ziel"]); }
    return ev;
  }
  const sterne = (g) => 1 + (g.nuts >= g.nutN / 2 ? 1 : 0) + (g.nuts >= g.nutN ? 1 : 0);
  globalThis.KERN = { H, TOP, FLOOR, FLAP, LEVELS, neu, schritt, treffer, mitte, offen, nutPos, winkel, sterne };
})();
