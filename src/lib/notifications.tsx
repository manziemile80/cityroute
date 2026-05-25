import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";

export type Notification = {
  id: string;
  user_id: string;
  route_id: string | null;
  incident_id: string | null;
  type: string;
  title: string;
  body: string | null;
  severity: string | null;
  read: boolean;
  created_at: string;
};

type Ctx = {
  notifications: Notification[];
  unread: number;
  markRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
};

const NotifCtx = createContext<Ctx | null>(null);

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<Notification[]>([]);

  const load = useCallback(async (uid: string) => {
    const { data } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", uid)
      .order("created_at", { ascending: false })
      .limit(30);
    setItems((data as Notification[]) || []);
  }, []);

  useEffect(() => {
    if (!user) {
      setItems([]);
      return;
    }
    load(user.id);
    const channel = supabase
      .channel(`notif:${user.id}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "notifications", filter: `user_id=eq.${user.id}` },
        (payload) => {
          const n = payload.new as Notification;
          setItems((prev) => [n, ...prev].slice(0, 30));
          toast(n.title, {
            description: n.body ?? undefined,
            duration: 7000,
            className:
              n.severity === "critical" || n.severity === "high"
                ? "border-l-4 border-l-traffic-red"
                : "border-l-4 border-l-traffic-yellow",
          });
          if ("Notification" in window && Notification.permission === "granted") {
            new Notification(n.title, { body: n.body ?? "" });
          }
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, load]);

  // Request browser push permission once after login
  useEffect(() => {
    if (user && "Notification" in window && Notification.permission === "default") {
      Notification.requestPermission().catch(() => {});
    }
  }, [user]);

  const markRead = async (id: string) => {
    await supabase.from("notifications").update({ read: true }).eq("id", id);
    setItems((p) => p.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };
  const markAllRead = async () => {
    if (!user) return;
    await supabase.from("notifications").update({ read: true }).eq("user_id", user.id).eq("read", false);
    setItems((p) => p.map((n) => ({ ...n, read: true })));
  };

  const unread = items.filter((n) => !n.read).length;

  return (
    <NotifCtx.Provider value={{ notifications: items, unread, markRead, markAllRead }}>
      {children}
    </NotifCtx.Provider>
  );
}

export function useNotifications() {
  const c = useContext(NotifCtx);
  if (!c) throw new Error("useNotifications must be inside NotificationsProvider");
  return c;
}