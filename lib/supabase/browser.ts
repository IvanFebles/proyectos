import { createBrowserClient } from "@supabase/ssr";
import { env } from "@/lib/supabase/env";

export const createClient = () => createBrowserClient(env.supabaseUrl, env.supabaseAnonKey);
