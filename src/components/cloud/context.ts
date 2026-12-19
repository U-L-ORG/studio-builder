"use client";

import { createContext, useContext } from "react";
import type { Role } from "@/lib/cloud/config";
import type { Me } from "@/lib/cloud/data";

/** Set when the editor is open on a project from the database. Null in the local (single-browser) editor. */
export type CloudInfo = { projectId: string; pageId: string; role: Role; linkRole: Role | null; me: Me };
export const CloudContext = createContext<CloudInfo | null>(null);
export const useCloud = () => useContext(CloudContext);
