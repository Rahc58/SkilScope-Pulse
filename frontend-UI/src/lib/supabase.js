import { createClient } from "@supabase/supabase-js";

const rawUrl = (import.meta.env.VITE_SUPABASE_URL || "").trim();
const rawKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || "").trim();

export const isSupabaseConfigured = Boolean(
  rawUrl &&
    rawKey &&
    rawUrl.startsWith("https://") &&
    !rawUrl.includes("your-project-id") &&
    !rawKey.includes("your-supabase")
);

const safeUrl = isSupabaseConfigured ? rawUrl : "https://placeholder.invalid";
const safeKey = isSupabaseConfigured ? rawKey : "placeholder-anon-key";

export const supabase = createClient(safeUrl, safeKey);
