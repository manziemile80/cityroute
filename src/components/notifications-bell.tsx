import { Bell } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useNotifications } from "@/lib/notifications";
import { formatDistanceToNow } from "date-fns";

export function NotificationsBell() {
  const { notifications, unread, markRead, markAllRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Notifications"
        className="relative size-9 rounded-full border border-border flex items-center justify-center hover:bg-secondary transition"
      >
        <Bell className="size-4" />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 size-4 rounded-full bg-traffic-red text-white text-[9px] font-bold flex items-center justify-center">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto rounded-xl border border-border bg-card shadow-2xl ring-1 ring-black/5 z-50">
          <div className="flex items-center justify-between p-3 border-b border-border">
            <h3 className="text-xs font-bold uppercase tracking-widest">Alerts</h3>
            {unread > 0 && (
              <button onClick={markAllRead} className="text-[10px] font-bold text-brand-blue uppercase">
                Mark all read
              </button>
            )}
          </div>
          {notifications.length === 0 ? (
            <div className="p-6 text-center text-xs text-muted-foreground">No alerts yet.</div>
          ) : (
            <ul>
              {notifications.map((n) => (
                <li
                  key={n.id}
                  onClick={() => !n.read && markRead(n.id)}
                  className={`p-3 border-b border-border last:border-0 cursor-pointer hover:bg-secondary/60 ${
                    !n.read ? "bg-brand-blue/5" : ""
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <span
                      className={`mt-1.5 size-2 rounded-full shrink-0 ${
                        n.severity === "critical" || n.severity === "high"
                          ? "bg-traffic-red"
                          : n.severity === "medium"
                          ? "bg-traffic-yellow"
                          : "bg-traffic-green"
                      }`}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-bold truncate">{n.title}</div>
                      {n.body && <div className="text-[11px] text-muted-foreground line-clamp-2">{n.body}</div>}
                      <div className="text-[10px] font-mono text-muted-foreground mt-1">
                        {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}