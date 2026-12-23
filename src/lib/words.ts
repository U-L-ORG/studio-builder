/** Short words the site itself adds (button names, some only for screen readers), in the site's language. */
const WORDS: Record<string, { menu: string; close: string; notice: string; all: string; filter: string; ended: string }> = {
  en: { menu: "Menu", close: "Close", notice: "Announcement", all: "All", filter: "Filter", ended: "Time's up" },
  sr: { menu: "Meni", close: "Zatvori", notice: "Obaveštenje", all: "Sve", filter: "Filter", ended: "Vreme je isteklo" },
  "sr-Cyrl": { menu: "Мени", close: "Затвори", notice: "Обавештење", all: "Све", filter: "Филтер", ended: "Време је истекло" },
  de: { menu: "Menü", close: "Schließen", notice: "Ankündigung", all: "Alle", filter: "Filter", ended: "Die Zeit ist abgelaufen" },
  fr: { menu: "Menu", close: "Fermer", notice: "Annonce", all: "Tout", filter: "Filtrer", ended: "C'est terminé" },
  es: { menu: "Menú", close: "Cerrar", notice: "Anuncio", all: "Todo", filter: "Filtrar", ended: "Se acabó el tiempo" },
  it: { menu: "Menu", close: "Chiudi", notice: "Annuncio", all: "Tutto", filter: "Filtra", ended: "Tempo scaduto" },
};

export const siteWords = (language: string) => WORDS[language] ?? WORDS.en;
