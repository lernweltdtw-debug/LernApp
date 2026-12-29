// Online-Schicht (Konto per E-Mail, Profil mit XP/Level, Rangliste) über Supabase.
// Aktiv nur, wenn config.js supabaseUrl + supabaseAnonKey enthält. Sonst: Online.enabled = false, App läuft offline.
window.Online = (function () {
  const C = window.DTW_CONFIG || {};
  const enabled = !!(C.supabaseUrl && C.supabaseAnonKey);
  const LIB = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js";
  let sb = null, user = null, profile = null, ready = null, kiUsed = 0;
  const listeners = [];
  const emit = () => listeners.forEach((f) => { try { f(); } catch (e) {} });
  const loadScript = (src) => new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = () => rej(new Error("Supabase konnte nicht geladen werden")); document.head.appendChild(s); });

  function init() {
    if (!enabled) return Promise.resolve(false);
    if (ready) return ready;
    ready = (async () => {
      await loadScript(LIB);
      sb = window.supabase.createClient(C.supabaseUrl, C.supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: true } });
      const { data } = await sb.auth.getSession(); user = (data.session && data.session.user) || null;
      if (user) await loadProfile();
      sb.auth.onAuthStateChange(async (_e, s) => { user = (s && s.user) || null; profile = null; if (user) await loadProfile(); emit(); });
      emit(); return true;
    })().catch((e) => { console.warn(e); return false; });
    return ready;
  }
  async function loadProfile() {
    const { data, error } = await sb.from("profiles").select("*").eq("id", user.id).maybeSingle();
    if (!error) profile = data || null;
    const u = await sb.from("ki_usage").select("n").eq("user_id", user.id); // Gratis-Scans insgesamt (nur Anzeige, der Server prüft selbst)
    if (!u.error) kiUsed = (u.data || []).reduce((a, r) => a + Math.floor(Number(r.n) + 1e-6), 0);
    return profile;
  }
  const errText = (e) => {
    const m = (e && e.message) || String(e);
    if (/Invalid login/i.test(m)) return "E-Mail oder Passwort falsch.";
    if (/Email not confirmed/i.test(m)) return "Bitte bestätige zuerst deine E-Mail (Link im Postfach).";
    if (/already registered/i.test(m)) return "Diese E-Mail ist schon registriert – bitte anmelden.";
    if (/Password should be/i.test(m)) return "Passwort zu kurz (mindestens 8 Zeichen).";
    if (/duplicate key|unique/i.test(m)) return "Dieser Name ist schon vergeben.";
    return m;
  };
  async function signUp(email, password, name) {
    const { data, error } = await sb.auth.signUp({ email, password, options: { data: { name }, emailRedirectTo: location.origin + location.pathname } });
    if (error) throw new Error(errText(error));
    return { needsConfirm: !data.session };
  }
  async function signIn(email, password) { const { error } = await sb.auth.signInWithPassword({ email, password }); if (error) throw new Error(errText(error)); }
  async function signOut() { await sb.auth.signOut(); user = null; profile = null; emit(); }
  async function resetPassword(email) { const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname }); if (error) throw new Error(errText(error)); }
  // Fortschritt hochladen (nur eigene Zeile, Felder laut RLS; is_pro kann der Browser nicht ändern)
  async function sync(local) {
    if (!sb || !user) return null;
    const row = { id: user.id, name: (profile && profile.name) || local.name || (user.user_metadata && user.user_metadata.name) || "Azubi", xp: Math.max(local.xp, (profile && profile.xp) || 0), week: local.week, weekly_xp: local.weeklyXp, level: local.level, updated_at: new Date().toISOString() };
    const upd = { ...row }; delete upd.id; // id ist laut Rechten nicht änderbar → beim Update weglassen
    const q = profile ? sb.from("profiles").update(upd).eq("id", user.id) : sb.from("profiles").insert(row);
    const { error } = await q; if (error) { console.warn(error); return null; }
    await loadProfile(); emit(); return profile;
  }
  async function rename(name) { if (!sb || !user) return; const { error } = await sb.from("profiles").update({ name }).eq("id", user.id); if (error) throw new Error(errText(error)); await loadProfile(); emit(); }
  async function leaderboard(kind, week) {
    if (!sb) return [];
    let q = sb.from("profiles").select("id,name,xp,weekly_xp,level,week,is_pro").limit(50);
    q = kind === "week" ? q.eq("week", week).order("weekly_xp", { ascending: false }) : q.order("xp", { ascending: false });
    const { data, error } = await q; if (error) { console.warn(error); return []; } return data || [];
  }
  // Serverfunktionen (Klassen, Wochenflug). Fehlt die Funktion noch in der Datenbank → Fehler mit .fehlt = true
  async function rpc(fn, args) {
    await init(); if (!sb) throw new Error("Keine Verbindung."); const { data, error } = await sb.rpc(fn, args || {});
    if (error) { const e = new Error(errText(error)); e.fehlt = error.code === "PGRST202" || error.code === "42883"; throw e; } return data;
  }
  return {
    enabled, init, rpc, signUp, signIn, signOut, resetPassword, sync, rename, leaderboard,
    onChange: (f) => listeners.push(f),
    get user() { return user; }, get profile() { return profile; },
    get isPro() { return !!(profile && profile.is_pro && (!profile.pro_until || new Date(profile.pro_until) > new Date())); },
    get kiUsed() { return kiUsed; },
    // KI-Lernhilfe (Edge Function "ki"); wirft Error mit deutscher Meldung
    async ki(body) { if (!sb) throw new Error("KI ist noch nicht eingerichtet."); if (!user) throw new Error("Bitte melde dich an, um die KI zu nutzen."); let { data, error } = await sb.functions.invoke("ki", { body }); if (error && error.context && error.context.status === 502) ({ data, error } = await sb.functions.invoke("ki", { body })); /* kurzer Aussetzer: einmal neu versuchen */ if (error) { let m = "KI nicht erreichbar.", pro = false; try { const j = await error.context.json(); m = j.error || m; pro = !!j.pro; } catch (e) {} const er = new Error(m); er.pro = pro; throw er; } if (body.mode === "scan") kiUsed += 1; return data; },
    checkoutUrl: () => (C.proCheckoutUrl ? C.proCheckoutUrl + (user ? (C.proCheckoutUrl.includes("?") ? "&" : "?") + "client_reference_id=" + encodeURIComponent(user.id) + "&prefilled_email=" + encodeURIComponent(user.email || "") : "") : ""),
  };
})();
