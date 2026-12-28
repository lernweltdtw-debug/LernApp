// Einstellungen für Online-Funktionen und die Pro-Version.
// Solange supabaseUrl/supabaseAnonKey leer sind, läuft die App komplett offline (Konto + Online-Rangliste ausgeblendet).
// Einrichtung: siehe ONLINE-SETUP.md im Ordner lernapp.
window.DTW_CONFIG = {
  supabaseUrl: "https://skdcwapbvjhvocrovcie.supabase.co", // Supabase-Projekt dtw-lernapp (seit 21.12.2026)
  supabaseAnonKey: "sb_publishable_keku1lYociBIYUdfuY4zQQ_NyDcK6kY", // öffentlicher Publishable Key (darf im Browser stehen, Schutz über Row Level Security)
  proCheckoutUrl: "",     // Bezahl-Link für Pro (z. B. Stripe Payment Link); leer = „Pro kommt bald“
  proPrice: "2,99 € / Monat", // Anzeige-Text, erst setzen, wenn der Bezahl-Link steht
  freeDailyLimit: 25,     // Fragen pro Tag in der Gratis-Version
  freeExamsPerWeek: 1,    // Prüfungssimulationen pro Woche in der Gratis-Version
  kiFree: 1,              // KI-Scans pro Konto insgesamt gratis, danach Pro (Anzeige; das echte Limit steht in der Edge Function: KI_LIMIT_FREE)
  rekordliste: true,      // Highscore-Rangliste im Flugmeister
  klassen: true,          // Klassen-Liga + Flug-Rangliste (supabase-klassen.sql ausgeführt am 26.12.2026)
};
