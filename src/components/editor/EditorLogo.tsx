"use client";

import { useState, type MouseEvent } from "react";
import { HOME, HomeLogo } from "@/components/HomeLogo";
import { AskDialog } from "@/components/cloud/ui";
import { cloudEnabled } from "@/lib/cloud/config";
import { Icon } from "./icons";
import { flushPage, useEditor } from "@/store/editor";
import { flushProject, projectSaving, useProject } from "@/store/project";

const WAIT_MS = 8000;
const pause = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

/** Save everything that is waiting. False when it failed or took too long. */
async function saveAll(): Promise<boolean> {
  // Apply the field being typed in first.
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  const until = Date.now() + WAIT_MS;
  void flushPage();
  flushProject();
  while (useEditor.getState().saveState === "saving" || projectSaving()) {
    if (Date.now() > until) return false;
    await pause(50);
  }
  return useEditor.getState().saveState !== "error" && !useProject.getState().saveError;
}

/** The way back to the projects: saves first, and asks before leaving if that didn't work. */
export function EditorLogo() {
  const [asking, setAsking] = useState(false);
  const leave = async (e: MouseEvent) => {
    // Opening it in a new tab leaves this page as it is.
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (await saveAll()) location.assign(HOME);
    else setAsking(true);
  };
  return (
    <>
      <HomeLogo onClick={(e) => void leave(e)}>
        {cloudEnabled ? (
          <>
            <Icon name="back" size={18} />
            <span className="sb-bar-word">Projects</span>
          </>
        ) : null}
      </HomeLogo>
      {asking && (
        <AskDialog
          title="Leave without saving?"
          text="Your last changes couldn't be saved. Close this and check your connection to keep them."
          action="Leave anyway"
          danger
          onSubmit={async () => location.assign(HOME)}
          onClose={() => setAsking(false)}
        />
      )}
    </>
  );
}
