import React, { useEffect, useState } from "react";
import { Bell, Check, CheckCheck } from "lucide-react";

const SAMPLE_NOTIFICATIONS = [
  {
    id: "n1",
    title: "New instructor application",
    message: "Priya Nair submitted documents for Std 9–12 Mathematics.",
    time: "2 min ago",
    read: false,
  },
  {
    id: "n2",
    title: "Course enrollment milestone",
    message: "Algebra & Trigonometry crossed 500 active students.",
    time: "18 min ago",
    read: false,
  },
  {
    id: "n3",
    title: "Payout request pending",
    message: "Instructor Rohan Kulkarni requested ₹14,500 settlement.",
    time: "1 hour ago",
    read: false,
  },
  {
    id: "n4",
    title: "New student batch registered",
    message: "32 new students joined Std 6 Science Explorers.",
    time: "2 hours ago",
    read: false,
  },
  {
    id: "n5",
    title: "Course content updated",
    message: "Physics & Calculus module 4 video uploaded for review.",
    time: "4 hours ago",
    read: false,
  },
  {
    id: "n6",
    title: "Instructor account approved",
    message: "Meera Deshmukh was verified and granted studio access.",
    time: "Yesterday",
    read: true,
  },
  {
    id: "n7",
    title: "Monthly revenue report ready",
    message: "October platform finance summary is available to export.",
    time: "2 days ago",
    read: true,
  },
];

export default function NotificationMenu({ notifications }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState(() =>
    Array.isArray(notifications) && notifications.length > 0
      ? notifications
      : SAMPLE_NOTIFICATIONS
  );

  useEffect(() => {
    if (Array.isArray(notifications) && notifications.length > 0) {
      setItems(notifications);
    }
  }, [notifications]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const unreadCount = items.filter((item) => !item.read).length;

  const markAsRead = (id) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: true } : item))
    );
  };

  const markAllRead = () => {
    setItems((prev) => prev.map((item) => ({ ...item, read: true })));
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
            {unreadCount}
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
            </div>

            {items.length > 0 ? (
              <ul className="mt-2 max-h-80 space-y-1.5 overflow-y-auto pr-0.5">
                {items.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => markAsRead(item.id)}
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
                No new notifications right now.
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
