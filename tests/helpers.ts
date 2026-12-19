import type { Block, Page } from "@/lib/schema";
import { DEFAULT_PROJECT, type Project } from "@/lib/project";

/** A block with a fixed id, so tests don't depend on newId(). */
export function blk(id: string, type: string, extra: Partial<Block> = {}): Block {
  return { id, type, span: { desktop: 12 }, props: {}, bindings: [], actions: [], children: [], ...extra };
}

export function root(children: Block[] = []): Block {
  return blk("root", "page", { children });
}

export function page(route: string, children: Block[], name = ""): Page {
  return { id: `p${route}`, name, route, access: "public", roles: [], root: root(children) };
}

export function project(overrides: Partial<Project> = {}): Project {
  return { ...structuredClone(DEFAULT_PROJECT), ...overrides };
}
