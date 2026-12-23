/** Short words the site itself adds (button names for screen readers, a countdown that is over), in the site's language. */
const WORDS: Record<string, { menu: string; close: string; notice: string; ended: string }> = {
  en: { menu: "Menu", close: "Close", notice: "Announcement", ended: "Time's up" },
  sr: { menu: "Meni", close: "Zatvori", notice: "Obaveštenje", ended: "Vreme je isteklo" },
  "sr-Cyrl": { menu: "Мени", close: "Затвори", notice: "Обавештење", ended: "Време је истекло" },
  de: { menu: "Menü", close: "Schließen", notice: "Ankündigung", ended: "Die Zeit ist abgelaufen" },
  fr: { menu: "Menu", close: "Fermer", notice: "Annonce", ended: "C'est terminé" },
  es: { menu: "Menú", close: "Cerrar", notice: "Anuncio", ended: "Se acabó el tiempo" },
  it: { menu: "Menu", close: "Chiudi", notice: "Annuncio", ended: "Tempo scaduto" },
};

export const siteWords = (language: string) => WORDS[language] ?? WORDS.en;
