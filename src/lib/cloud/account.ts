"use client";

import { create } from "zustand";
import { supabase } from "./browser";
import { passwordProblem, setPasswordMessage } from "./password";

/** What a signed-in person can change about their own account. */

export const MAX_NAME = 60;

export async function saveName(id: string, name: string) {
  const { error } = await supabase().from("profiles").update({ display_name: name }).eq("id", id);
  if (error) throw new Error(`Your name couldn't be saved: ${error.message}`);
}

/** Sets a new password and signs the person out everywhere else. Throws what to tell them. */
export async function changePassword(password: string, repeat: string, email: string) {
  const problem = passwordProblem(password, repeat, email);
  if (problem) throw new Error(problem);
  const { error } = await supabase().auth.updateUser({ password });
  if (error) throw new Error(setPasswordMessage(error));
  await signOutOthers().catch(() => {
    throw new Error("Your password is saved, but your other devices couldn't be signed out. Try that again from Account settings.");
  });
}

export async function signOutOthers() {
  const { error } = await supabase().auth.signOut({ scope: "others" });
  if (error) throw new Error("Your other devices couldn't be signed out. Check your connection and try again.");
}

// ─── Photos ───

type Photos = {
  /** By person. null: they have none. Missing: not read yet. */
  of: Record<string, string | null>;
  /** False when the database doesn't have 0006_profile_photo.sql yet. */
  ready: boolean;
};
export const usePhotos = create<Photos>(() => ({ of: {}, ready: true }));

const asked = new Set<string>();
let waiting: string[] = [];

/** Read somebody's photo once. Requests made together are sent as one. */
export function wantPhoto(id: string) {
  if (asked.has(id) || !usePhotos.getState().ready) return;
  asked.add(id);
  if (waiting.push(id) === 1) setTimeout(readPhotos, 30);
}

async function readPhotos() {
  const ids = waiting;
  waiting = [];
  const { data, error } = await supabase().from("profiles").select("id, photo").in("id", ids);
  if (error) {
    // 42703: there is no such column. Anything else may pass, so ask again next time.
    if (error.code === "42703") usePhotos.setState({ ready: false });
    else ids.forEach((id) => asked.delete(id));
    return;
  }
  usePhotos.setState((s) => ({ of: { ...s.of, ...Object.fromEntries(data.map((r) => [r.id as string, r.photo as string | null])) } }));
}

export async function savePhoto(id: string, photo: string | null) {
  const { error } = await supabase().from("profiles").update({ photo }).eq("id", id);
  if (error) throw new Error(`Your photo couldn't be saved: ${error.message}`);
  asked.add(id);
  usePhotos.setState((s) => ({ of: { ...s.of, [id]: photo } }));
}

const SIDE = 192;

/** The middle of a picture as a small square JPEG. */
export async function squarePhoto(file: Blob): Promise<string> {
  const picture = await createImageBitmap(file).catch(() => {
    throw new Error("That file couldn't be opened as a picture. Choose a JPG, PNG or WebP.");
  });
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIDE;
  const ctx = canvas.getContext("2d")!;
  // JPEG has no transparency: without this, see-through parts turn black.
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, SIDE, SIDE);
  ctx.imageSmoothingQuality = "high";
  const side = Math.min(picture.width, picture.height);
  ctx.drawImage(picture, (picture.width - side) / 2, (picture.height - side) / 2, side, side, 0, 0, SIDE, SIDE);
  picture.close();
  return canvas.toDataURL("image/jpeg", 0.86);
}
