import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, Check, CheckCheck, RefreshCw, Trash2 } from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:9005/api";

function formatRelativeTime(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSeconds < 60) return "Just now";
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

function normalizeNotification(item) {
  return {
    id: item._id || item.id,
    title: item.title || "Notification",
    message: item.message || "",
    time: item.time || formatRelativeTime(item.createdAt),
    read: Boolean(item.isRead ?? item.read),
    link: item.link || "",
    type: item.type || "system",
  };
}

const getAuthToken = () =>
  localStorage.getItem("kiddo_key") || localStorage.getItem("token");

export default function NotificationMenu({ notifications }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState(() =>
    Array.isArray(notifications) ? notifications.map(normalizeNotification) : []
  );
  const [loading, setLoading] = useState(false);

  const fetchNotifications = useCallback(async () => {
    const token = getAuthToken();
    if (!token) return;

    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/notifications?limit=30`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const json = await res.json();
      if (res.ok && json.success && Array.isArray(json.data)) {
        setItems(json.data.map(normalizeNotification));
      }
    } catch {
      // Keep current notifications on transient network error
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (Array.isArray(notifications)) {
      setItems(notifications.map(normalizeNotification));
      return undefined;
    }

    fetchNotifications();
    const intervalId = setInterval(fetchNotifications, 30000);
    return () => clearInterval(intervalId);
  }, [notifications, fetchNotifications]);

  useEffect(() => {
    if (open && !Array.isArray(notifications)) {
      fetchNotifications();
    }
  }, [open, notifications, fetchNotifications]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const unreadCount = items.filter((item) => !item.read).length;

  const markAsRead = async (item) => {
    const id = item.id;
    setItems((prev) =>
      prev.map((entry) => (entry.id === id ? { ...entry, read: true } : entry))
    );

    const token = getAuthToken();
    if (token && !Array.isArray(notifications)) {
      fetch(`${API_URL}/notifications/${id}/read`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }).catch(() => {});
    }

    if (item.link) {
      setOpen(false);
      navigate(item.link);
    }
  };

  const markAllRead = async () => {
    setItems((prev) => prev.map((item) => ({ ...item, read: true })));

    const token = getAuthToken();
    if (token && !Array.isArray(notifications)) {
      fetch(`${API_URL}/notifications/read-all`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }).catch(() => {});
    }
  };

  const clearAllNotifications = async () => {
    setItems([]);

    const token = getAuthToken();
    if (token && !Array.isArray(notifications)) {
      fetch(`${API_URL}/notifications`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }).catch(() => {});
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Notifications"
        aria-expanded={open}
        aria-haspopup="dialog"
        className="relative inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 focus:outline-none"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#f0440a] px-1 text-[10px] font-bold text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-label="Close notifications"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 cursor-default"
          />
          <div
            role="dialog"
            aria-label="Notifications"
            className="fixed inset-x-3 top-24 z-50 overflow-hidden rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-96"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Notifications
                </span>
                <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-[#f0440a]">
                  {unreadCount > 0 ? `${unreadCount} New` : "All read"}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {loading && (
                  <RefreshCw className="h-3.5 w-3.5 animate-spin text-slate-400" />
                )}
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-slate-500 transition hover:text-[#f0440a]"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Mark all read
                  </button>
                )}
                {items.length > 0 && (
                  <button
                    type="button"
                    onClick={clearAllNotifications}
                    className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-slate-500 transition hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Clear all
                  </button>
                )}
              </div>
            </div>

            {items.length > 0 ? (
              <ul className="mt-2 max-h-80 space-y-1.5 overflow-y-auto pr-0.5">
                {items.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => markAsRead(item)}
                      className={`flex w-full cursor-pointer items-start gap-2.5 rounded-xl p-2.5 text-left transition ${
                        item.read
                          ? "bg-transparent hover:bg-slate-50"
                          : "bg-indigo-50/70 hover:bg-indigo-50"
                      }`}
                    >
                      <span className="mt-1.5 flex h-4 w-4 shrink-0 items-center justify-center">
                        {item.read ? (
                          <Check className="h-3.5 w-3.5 text-slate-400" />
                        ) : (
                          <span className="h-2 w-2 rounded-full bg-[#f0440a]" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <p
                            className={`truncate text-xs ${
                              item.read
                                ? "font-medium text-slate-600"
                                : "font-semibold text-slate-900"
                            }`}
                          >
                            {item.title}
                          </p>
                          <span className="shrink-0 text-[10px] text-slate-400">
                            {item.time}
                          </span>
                        </div>
                        {item.message && (
                          <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-slate-500">
                            {item.message}
                          </p>
                        )}
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-6 text-center text-xs text-slate-500">
                {loading
                  ? "Loading notifications..."
                  : "No new notifications right now."}
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
