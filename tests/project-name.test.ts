import { beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_PROJECT, type Project } from "@/lib/project";

const flushAll = () => vi.advanceTimersByTimeAsync(2000);

/** An editor tab on a project saved in `db`, as saveProject does it. */
async function openTab(db: { name: string }) {
  vi.resetModules();
  const { useProject, setProjectSaver } = await import("@/store/project");
  setProjectSaver({
    save: async (_p: Project, name?: string) => {
      if (name !== undefined) db.name = name;
      return db.name;
    },
    delay: 1200,
  });
  useProject.getState().hydrate({ ...DEFAULT_PROJECT, settings: { ...DEFAULT_PROJECT.settings, name: db.name } }, { readOnly: false });
  return useProject;
}

describe("the project's name", () => {
  beforeEach(() => void vi.useFakeTimers());

  it("is saved right away when it's changed in Settings", async () => {
    const db = { name: "Untitled project" };
    const tab = await openTab(db);
    tab.getState().updateSettings({ name: "Bakery" });
    await vi.advanceTimersByTimeAsync(0);
    expect(db.name).toBe("Bakery");
  });

  it("isn't put back by an editor that still has the old one", async () => {
    const db = { name: "Untitled project" };
    const tab = await openTab(db);
    db.name = "Bakery"; // Renamed on the projects page.
    tab.getState().updateSettings({ siteTitle: "Fresh bread" });
    await flushAll();
    expect(db.name).toBe("Bakery");
    expect(tab.getState().project.settings).toMatchObject({ name: "Bakery", siteTitle: "Fresh bread" });
  });

  it("keeps a name typed while an older one is being read", async () => {
    const db = { name: "Untitled project" };
    const tab = await openTab(db);
    const reading = tab.getState().syncName(async () => {
      tab.getState().updateSettings({ name: "Bakery" });
      return "Untitled project";
    });
    await reading;
    await flushAll();
    expect(tab.getState().project.settings.name).toBe("Bakery");
    expect(db.name).toBe("Bakery");
  });

  it("is saved again after a failed save", async () => {
    const db = { name: "Untitled project" };
    const tab = await openTab(db);
    const { setProjectSaver } = await import("@/store/project");
    let offline = true;
    setProjectSaver({
      save: async (_p: Project, name?: string) => {
        if (offline) throw new Error("offline");
        if (name !== undefined) db.name = name;
        return db.name;
      },
      delay: 1200,
    });
    tab.getState().updateSettings({ name: "Bakery" });
    await flushAll();
    expect(tab.getState().saveError).toBe(true);
    offline = false;
    tab.getState().updateSettings({ language: "sr" });
    await flushAll();
    expect(db.name).toBe("Bakery");
    expect(tab.getState().project.settings.name).toBe("Bakery");
  });

  it("stays when the project is reset", async () => {
    const tab = await openTab({ name: "Bakery" });
    tab.getState().reset();
    expect(tab.getState().project.settings.name).toBe("Bakery");
  });
});
