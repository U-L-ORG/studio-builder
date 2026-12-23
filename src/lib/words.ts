/** Short words the site itself adds (button names for screen readers), in the site's language. */
const WORDS: Record<string, { menu: string; close: string; notice: string }> = {
  en: { menu: "Menu", close: "Close", notice: "Announcement" },
  sr: { menu: "Meni", close: "Zatvori", notice: "Obaveštenje" },
  "sr-Cyrl": { menu: "Мени", close: "Затвори", notice: "Обавештење" },
  de: { menu: "Menü", close: "Schließen", notice: "Ankündigung" },
  fr: { menu: "Menu", close: "Fermer", notice: "Annonce" },
  es: { menu: "Menú", close: "Cerrar", notice: "Anuncio" },
  it: { menu: "Menu", close: "Chiudi", notice: "Annuncio" },
};

export const siteWords = (language: string) => WORDS[language] ?? WORDS.en;
