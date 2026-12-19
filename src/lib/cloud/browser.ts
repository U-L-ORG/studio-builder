"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./config";

let client: SupabaseClient | null = null;

/** One Supabase client per tab. Only call when cloudEnabled. */
export function supabase(): SupabaseClient {
  if (!client) client = createBrowserClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      // Cursors (~8/s) plus batched edits (~10/s) stay under this.
      realtime: { params: { eventsPerSecond: 30 } },
    });
  return client;
}
