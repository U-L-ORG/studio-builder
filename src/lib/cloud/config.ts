/** Supabase is optional: without these, the editor runs on its own in this browser. */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
export const cloudEnabled = !!(SUPABASE_URL && SUPABASE_ANON_KEY);

export type Role = "owner" | "editor" | "commenter" | "viewer";
export const ROLE_LABELS: Record<Role, string> = { owner: "Owner", editor: "Can edit", commenter: "Can comment", viewer: "Can view" };
export const canEdit = (r: Role | null | undefined) => r === "owner" || r === "editor";
export const canComment = (r: Role | null | undefined) => r === "owner" || r === "editor" || r === "commenter";
