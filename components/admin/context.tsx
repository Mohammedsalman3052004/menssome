"use client";

import type { SupabaseClient } from "@supabase/supabase-js";
import { createContext, useContext } from "react";

export type Toast = "ok" | "error";

export type AdminContextValue = {
  db: SupabaseClient;
  email: string;
  notify: (message: string, kind?: Toast) => void;
  /** Tells the public website to refresh so visitors see the change straight away. */
  publish: () => Promise<void>;
};

export const AdminContext = createContext<AdminContextValue | null>(null);

export function useAdmin(): AdminContextValue {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used inside AdminShell");
  return ctx;
}
