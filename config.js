// Einstellungen für Online-Funktionen und die Pro-Version.
// Solange supabaseUrl/supabaseAnonKey leer sind, läuft die App komplett offline (Konto + Online-Rangliste ausgeblendet).
// Einrichtung: siehe ONLINE-SETUP.md im Ordner lernapp.
window.DTW_CONFIG = {
  supabaseUrl: "",        // z. B. "https://xxxx.supabase.co"
  supabaseAnonKey: "",    // öffentlicher „anon“-Schlüssel (darf im Browser stehen, Schutz über Row Level Security)
  proCheckoutUrl: "",     // Bezahl-Link für Pro (z. B. Stripe Payment Link); leer = „Pro kommt bald“
  proPrice: "2,99 € / Monat", // Anzeige-Text, erst setzen, wenn der Bezahl-Link steht
  freeDailyLimit: 25,     // Fragen pro Tag in der Gratis-Version
  freeExamsPerWeek: 1,    // Prüfungssimulationen pro Woche in der Gratis-Version
  kiFree: 3,              // KI-Scans pro Tag gratis (Anzeige; das echte Limit steht in der Edge Function: KI_LIMIT_FREE)
};
