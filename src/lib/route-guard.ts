import { redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export async function requireAuth() {
  if (typeof window === "undefined") return;
  const { data } = await supabase.auth.getSession();
  if (!data.session) {
    throw redirect({ to: "/login" });
  }
  return { userId: data.session.user.id };
}

export async function requireAdmin() {
  if (typeof window === "undefined") return;
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw redirect({ to: "/login" });
  const { data: roles } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", data.session.user.id);
  if (!roles?.some((r) => r.role === "admin")) {
    throw redirect({ to: "/dashboard" });
  }
  return { userId: data.session.user.id };
}