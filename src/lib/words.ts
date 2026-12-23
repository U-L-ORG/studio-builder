/** Short words the site itself adds (button names, some only for screen readers), in the site's language. */
const WORDS: Record<string, { menu: string; close: string; notice: string; all: string; filter: string }> = {
  en: { menu: "Menu", close: "Close", notice: "Announcement", all: "All", filter: "Filter" },
  sr: { menu: "Meni", close: "Zatvori", notice: "Obaveštenje", all: "Sve", filter: "Filter" },
  "sr-Cyrl": { menu: "Мени", close: "Затвори", notice: "Обавештење", all: "Све", filter: "Филтер" },
  de: { menu: "Menü", close: "Schließen", notice: "Ankündigung", all: "Alle", filter: "Filter" },
  fr: { menu: "Menu", close: "Fermer", notice: "Annonce", all: "Tout", filter: "Filtrer" },
  es: { menu: "Menú", close: "Cerrar", notice: "Anuncio", all: "Todo", filter: "Filtrar" },
  it: { menu: "Menu", close: "Chiudi", notice: "Annuncio", all: "Tutto", filter: "Filtra" },
};

export const siteWords = (language: string) => WORDS[language] ?? WORDS.en;
