"use client";

import { useRef, useState } from "react";
import { UiColorFields } from "@/components/UiColors";
import { useAppearance } from "@/lib/appearance";
import { MAX_NAME, changePassword, saveName, savePhoto, signOutOthers, squarePhoto, usePhotos } from "@/lib/cloud/account";
import type { Me } from "@/lib/cloud/data";
import { MIN_PASSWORD } from "@/lib/cloud/password";
import { Avatar } from "./Avatar";
import { Dialog } from "./ui";

/** The signed-in person's own settings. `onChange` gets their new details. */
export function AccountDialog({ me, onChange, onClose }: { me: Me; onChange: (me: Me) => void; onClose: () => void }) {
  const [name, setName] = useState(me.name);
  const [password, setPassword] = useState<{ first: string; repeat: string } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  /** The result of the last thing done, shown under its own section. */
  const [said, setSaid] = useState<{ at: string; text: string; bad?: boolean } | null>(null);
  const [theme, setTheme] = useAppearance();
  const photo = usePhotos((s) => s.of[me.id]);
  const photosReady = usePhotos((s) => s.ready);
  const picker = useRef<HTMLInputElement>(null);

  const act = async (at: string, done: string, fn: () => Promise<void>) => {
    setBusy(at);
    setSaid(null);
    try {
      await fn();
      setSaid({ at, text: done });
    } catch (e) {
      setSaid({ at, text: (e as Error).message, bad: true });
    } finally {
      setBusy(null);
    }
  };
  const result = (at: string) =>
    said?.at === at && (
      <p className={said.bad ? "sb-error" : "sb-hint"} role={said.bad ? "alert" : "status"}>
        {said.text}
      </p>
    );

  return (
    <Dialog title="Account settings" onClose={onClose}>
      {me.test ? (
        <p className="sb-hint">This is a shared test account, so its name, photo and password stay as they are.</p>
      ) : (
        <>
          <div className="sb-account-photo">
            <Avatar name={me.name} id={me.id} size={64} />
            <div>
              <div className="sb-account-row">
                <input
                  ref={picker}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                  hidden
                  aria-label="Photo"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (file) void act("photo", "Photo saved.", async () => savePhoto(me.id, await squarePhoto(file)));
                  }}
                />
                <button type="button" className="sb-btn" disabled={!!busy || !photosReady} onClick={() => picker.current?.click()}>
                  {busy === "photo" ? "Saving…" : photo ? "Change photo" : "Add photo"}
                </button>
                {photo && (
                  <button type="button" className="sb-btn" disabled={!!busy} onClick={() => void act("photo", "Photo removed.", () => savePhoto(me.id, null))}>
                    Remove
                  </button>
                )}
              </div>
              {result("photo") || (
                <p className="sb-hint">
                  {photosReady ? (
                    "Teammates see it next to your name. The middle of the picture is used."
                  ) : (
                    <>
                      Photos need a database update: run <code>supabase/migrations/0006_profile_photo.sql</code>.
                    </>
                  )}
                </p>
              )}
            </div>
          </div>

          <form
            className="sb-account-row"
            onSubmit={(e) => {
              e.preventDefault();
              const next = name.trim();
              void act("name", "Name saved.", async () => {
                await saveName(me.id, next);
                setName(next);
                onChange({ ...me, name: next });
              });
            }}
          >
            <label className="sb-field">
              <span>Name</span>
              <input required maxLength={MAX_NAME} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <button type="submit" className="sb-btn" disabled={!!busy || !name.trim() || name.trim() === me.name}>
              {busy === "name" ? "Saving…" : "Save"}
            </button>
          </form>
          {result("name")}
          <label className="sb-field">
            <span>Email</span>
            <input type="email" value={me.email} readOnly aria-describedby="account-email" />
          </label>
          <p className="sb-hint" id="account-email">
            This is the address you log in and get invited with, so it can&apos;t be changed here.
          </p>

          <h3 className="sb-section-title">Password</h3>
          {password ? (
            <form
              className="sb-stack"
              onSubmit={(e) => {
                e.preventDefault();
                void act("password", "Password saved. Your other devices are signed out.", async () => {
                  await changePassword(password.first, password.repeat, me.email);
                  setPassword(null);
                });
              }}
            >
              {/* Lets password managers save the new password under the right account. */}
              <input type="email" autoComplete="username" value={me.email} readOnly hidden />
              <label className="sb-field">
                <span>New password</span>
                <input type="password" required autoFocus autoComplete="new-password" aria-describedby="account-password" value={password.first} onChange={(e) => setPassword({ ...password, first: e.target.value })} />
              </label>
              <label className="sb-field">
                <span>Repeat the password</span>
                <input type="password" required autoComplete="new-password" value={password.repeat} onChange={(e) => setPassword({ ...password, repeat: e.target.value })} />
              </label>
              <p className="sb-hint" id="account-password">
                At least {MIN_PASSWORD} characters, and not used anywhere else. Your other devices will be signed out.
              </p>
              <div className="sb-dialog-foot">
                <button type="button" className="sb-btn" onClick={() => (setPassword(null), setSaid(null))}>
                  Cancel
                </button>
                <button type="submit" className="sb-btn sb-btn--primary" disabled={!!busy || !password.first || !password.repeat}>
                  {busy === "password" ? "Saving…" : "Save password"}
                </button>
              </div>
            </form>
          ) : (
            <div className="sb-account-row">
              <p className="sb-hint">For logging in without your Google account. Google keeps working.</p>
              <button type="button" className="sb-btn" disabled={!!busy} onClick={() => (setPassword({ first: "", repeat: "" }), setSaid(null))}>
                Set or change password
              </button>
            </div>
          )}
          {result("password")}
        </>
      )}

      <h3 className="sb-section-title">Appearance</h3>
      <div className="sb-account-row">
        <p className="sb-hint">How the builder looks on this device. Your sites don&apos;t change.</p>
        <div className="sb-segment" role="group" aria-label="Appearance">
          {(["dark", "light"] as const).map((t) => (
            <button key={t} type="button" aria-pressed={theme === t} onClick={() => setTheme(t)}>
              {t === "dark" ? "Dark" : "Light"}
            </button>
          ))}
        </div>
      </div>

      <h3 className="sb-section-title">Builder colours</h3>
      <UiColorFields />

      {!me.test && (
        <>
          <h3 className="sb-section-title">Devices</h3>
          <div className="sb-account-row">
            <p className="sb-hint">Left yourself logged in somewhere? This device stays logged in.</p>
            <button type="button" className="sb-btn" disabled={!!busy} onClick={() => void act("devices", "Your other devices are signed out.", signOutOthers)}>
              Sign out other devices
            </button>
          </div>
          {result("devices")}
        </>
      )}
    </Dialog>
  );
}
