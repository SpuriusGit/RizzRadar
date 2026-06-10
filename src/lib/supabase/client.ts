import { createBrowserClient } from "@supabase/ssr";

// Fallbacks keep `next build` working before env vars are configured.
// The app itself requires real values at runtime.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://placeholder.supabase.co",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "placeholder-anon-key"
  );
}
