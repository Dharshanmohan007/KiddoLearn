import React from "react";
import {
  BookOpen,
  Briefcase,
  Home,
  ListVideo,
  LogOut,
  Power,
  ShieldCheck,
  UserCheck,
  Users,
  Wallet,
} from "lucide-react";

const NAV_ITEMS = [
  { id: "home", label: "Home", icon: Home },
  { id: "users", label: "Instructor Management", icon: UserCheck },
  { id: "user-management", label: "User Management", icon: Users },
  { id: "courses", label: "Courses", icon: BookOpen },
  { id: "admin-courses", label: "Admin Courses", icon: Briefcase },
  { id: "lesson-approval", label: "Lesson Approval", icon: ListVideo },
  { id: "finance", label: "Finance", icon: Wallet },
];

export default function AdminSidebar({
  activeTab = "home",
  onTabChange,
  onLogout,
}) {
  return (
    <>
      {/* Desktop / Tablet floating pill sidebar (icon-only, non-expanding, hover tooltips) */}
      <aside
        aria-label="Admin navigation"
        className="sticky top-4 z-50 hidden h-[calc(100vh-2rem)] w-16 shrink-0 flex-col items-center justify-between rounded-full border border-slate-200 bg-white py-4 shadow-sm transition-colors md:flex"
      >
        {/* Top subtle emblem */}
        <div
          className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-500"
          title="Admin Portal"
        >
          <ShieldCheck className="h-5 w-5" />
        </div>

        {/* Center nav links (icon-only + hover tooltip) */}
        <nav className="flex flex-col items-center gap-3">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <div key={id} className="group relative flex items-center">
                <button
                  type="button"
                  onClick={() => onTabChange?.(id)}
                  aria-label={label}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-full transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    isActive
                      ? "bg-[#f0440a] text-white shadow-[0_8px_20px_rgba(240,68,10,0.35)]"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
                </button>

                {/* Hover tooltip */}
                <span
                  role="tooltip"
                  className="pointer-events-none absolute left-full z-50 ml-3 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition-all duration-150 translate-x-[-4px] group-hover:translate-x-0 group-hover:opacity-100 group-focus-within:translate-x-0 group-focus-within:opacity-100"
                >
                  {label}
                </span>
              </div>
            );
          })}
        </nav>

        {/* Bottom logout button */}
        <div className="group relative flex items-center">
          <button
            type="button"
            onClick={onLogout}
            aria-label="Log out"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-indigo-50 hover:text-[#f0440a] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <LogOut className="h-[18px] w-[18px]" strokeWidth={2} />
          </button>
          <span
            role="tooltip"
            className="pointer-events-none absolute left-full z-50 ml-3 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition-all duration-150 translate-x-[-4px] group-hover:translate-x-0 group-hover:opacity-100 group-focus-within:translate-x-0 group-focus-within:opacity-100"
          >
            Log out
          </span>
        </div>
      </aside>

      {/* Mobile floating bottom pill navigation */}
      <nav
        aria-label="Mobile admin navigation"
        className="fixed inset-x-4 bottom-4 z-40 flex items-center justify-around rounded-full border border-slate-200 bg-white px-3 py-2 shadow-lg md:hidden"
      >
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onTabChange?.(id)}
              aria-label={label}
              aria-current={isActive ? "page" : undefined}
              className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-all ${
                isActive
                  ? "bg-[#f0440a] text-white shadow-md shadow-indigo-900/20"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
            </button>
          );
        })}
        <button
          type="button"
          onClick={onLogout}
          aria-label="Log out"
          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full  transition-colors hover:bg-indigo-50 text-[#f0440a] bg-[#f0440a]/20"
        >
          <Power className="h-[18px] w-[18px]" strokeWidth={2} />
        </button>
      </nav>
    </>
  );
}
