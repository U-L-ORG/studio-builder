"use client";

import { useEffect } from "react";
import { usePhotos, wantPhoto } from "@/lib/cloud/account";
import { colorFor } from "@/lib/cloud/live";

/** Somebody's photo, or their first letter in their colour. */
export function Avatar({ name, id, size = 22 }: { name: string; id: string; size?: number }) {
  const photo = usePhotos((s) => s.of[id]);
  useEffect(() => wantPhoto(id), [id]);
  return (
    <span className="sb-avatar" style={{ width: size, height: size, ["--who" as string]: colorFor(id) }} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element -- a small picture kept in the profile, nothing to optimise */}
      {photo ? <img src={photo} alt="" draggable={false} /> : name.slice(0, 1).toUpperCase()}
    </span>
  );
}
