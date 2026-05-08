import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

type Database = {
  public: {
    Tables: {
      app_users: {
        Row: {
          id: string;
          name: string;
          email: string;
          password_hash: string;
          password_salt: string;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          name: string;
          email: string;
          password_hash: string;
          password_salt: string;
          created_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["app_users"]["Insert"]>;
        Relationships: [];
      };
      app_sessions: {
        Row: {
          token_hash: string;
          user_id: string;
          expires_at: string;
          created_at: string | null;
        };
        Insert: {
          token_hash: string;
          user_id: string;
          expires_at: string;
          created_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["app_sessions"]["Insert"]>;
        Relationships: [];
      };
      saved_colleges: {
        Row: {
          id: string;
          user_id: string;
          college_id: string;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          college_id: string;
          created_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["saved_colleges"]["Insert"]>;
        Relationships: [];
      };
      saved_comparisons: {
        Row: {
          id: string;
          user_id: string;
          pair_key: string;
          left_college_id: string;
          right_college_id: string;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          pair_key: string;
          left_college_id: string;
          right_college_id: string;
          created_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["saved_comparisons"]["Insert"]>;
        Relationships: [];
      };
      colleges: {
        Row: {
          id: string | number;
          name: string | null;
          location: string | null;
          fees: string | number | null;
          rating: string | number | null;
          description: string | null;
          placement_percentage: string | number | null;
        };
        Insert: {
          id?: string | number;
          name: string | null;
          location: string | null;
          fees: string | number | null;
          rating: string | number | null;
          description: string | null;
          placement_percentage: string | number | null;
        };
        Update: Partial<Database["public"]["Tables"]["colleges"]["Insert"]>;
        Relationships: [];
      };
    };
  };
};

let adminSupabase: SupabaseClient<Database> | null = null;

export function hasAdminSupabaseConfig() {
  return Boolean(supabaseUrl && (serviceRoleKey || anonKey));
}

export function getAdminSupabase(): SupabaseClient<Database> {
  if (!hasAdminSupabaseConfig()) {
    throw new Error("Missing Supabase admin environment variables.");
  }

  const url = supabaseUrl as string;
  const key = (serviceRoleKey || anonKey) as string;

  if (!adminSupabase) {
    adminSupabase = createClient<Database>(url, key, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }) as SupabaseClient<Database>;
  }

  return adminSupabase;
}
