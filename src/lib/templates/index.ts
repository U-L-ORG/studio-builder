import type { SiteTemplate } from "./kit";
import { agency } from "./agency";
import { architecture } from "./architecture";
import { clinic } from "./clinic";
import { conference } from "./conference";
import { film } from "./film";
import { fitness } from "./fitness";
import { hotel } from "./hotel";
import { law } from "./law";
import { portfolio } from "./portfolio";
import { restaurant } from "./restaurant";
import { saas } from "./saas";
import { shop } from "./shop";

export type { SiteTemplate, TemplatePage } from "./kit";

/**
 * Starter templates: whole sites (theme plus pages) to begin a client project from.
 * Each page is built fresh on every use, so blocks get new ids and copies are independent.
 * Images are left empty (the placeholder shows) so each client's own photos go in; their alt text
 * describes the shot the layout was designed for.
 */
export const TEMPLATES: SiteTemplate[] = [restaurant, portfolio, agency, architecture, saas, shop, film, hotel, fitness, law, clinic, conference];

export const templateById = (id: string) => TEMPLATES.find((t) => t.id === id);
