/** Short words the site itself adds (button names, some only for screen readers), in the site's language. */
const WORDS: Record<string, { menu: string; close: string; notice: string; all: string; filter: string; ended: string; chat: string }> = {
  en: { menu: "Menu", close: "Close", notice: "Announcement", all: "All", filter: "Filter", ended: "Time's up", chat: "Chat with us" },
  sr: { menu: "Meni", close: "Zatvori", notice: "Obaveštenje", all: "Sve", filter: "Filter", ended: "Vreme je isteklo", chat: "Pišite nam" },
  "sr-Cyrl": { menu: "Мени", close: "Затвори", notice: "Обавештење", all: "Све", filter: "Филтер", ended: "Време је истекло", chat: "Пишите нам" },
  de: { menu: "Menü", close: "Schließen", notice: "Ankündigung", all: "Alle", filter: "Filter", ended: "Die Zeit ist abgelaufen", chat: "Schreiben Sie uns" },
  fr: { menu: "Menu", close: "Fermer", notice: "Annonce", all: "Tout", filter: "Filtrer", ended: "C'est terminé", chat: "Écrivez-nous" },
  es: { menu: "Menú", close: "Cerrar", notice: "Anuncio", all: "Todo", filter: "Filtrar", ended: "Se acabó el tiempo", chat: "Escríbenos" },
  it: { menu: "Menu", close: "Chiudi", notice: "Annuncio", all: "Tutto", filter: "Filtra", ended: "Tempo scaduto", chat: "Scrivici" },
};

export const siteWords = (language: string) => WORDS[language] ?? WORDS.en;
