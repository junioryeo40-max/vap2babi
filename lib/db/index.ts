import type { Store } from "./store";
import { localStore } from "./local";
import { supabaseStore } from "./supabase";

export const usingSupabase = Boolean(process.env.SUPABASE_URL?.trim() && process.env.SUPABASE_SERVICE_ROLE_KEY?.trim());

export const db: Store = usingSupabase ? supabaseStore : localStore;
