import React from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import ThemeToggle from "../common/ThemeToggle";
import NotificationMenu from "../common/NotificationMenu";

export const AdminNavbar = ({ searchQuery = "", onSearchChange }) => {
  const { user } = useAuth();
  const profile = user?.profile || {};

  const adminName =
    `${profile.firstName || ""} ${profile.lastName || ""}`.trim() ||
    "Administrator";
  const initials = (profile.firstName?.[0] || "A").toUpperCase();

  return (
    <header className="sticky top-4 z-30 w-full rounded-2xl border border-slate-200 bg-white px-4 shadow-sm transition-colors sm:px-6">
      <div className="flex h-16 items-center justify-between gap-3 sm:gap-4">
        {/* Left: Brand */}
        <Link to="/admin" className="flex shrink-0 items-center gap-2.5 group">
          <svg
            viewBox="0 0 32 20"
            className="h-5 w-7 text-[#f0440a] transition-transform group-hover:scale-105"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M0 20V9a7 7 0 0 1 14 0v11h-5V9a2 2 0 0 0-4 0v11H0Zm18 0V9a7 7 0 0 1 14 0v11h-5V9a2 2 0 0 0-4 0v11h-5Z" />
          </svg>
          <span className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
            Learnix
          </span>
        </Link>

        {/* Right: Search + Dark/Light Toggle + Notification + Profile Menu */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Search pill */}
          <div className="relative hidden sm:block">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange?.(e.target.value)}
              placeholder="Search..."
              aria-label="Search admin dashboard"
              className="h-10 w-44 rounded-full border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#f0440a] focus:outline-none md:w-64 lg:w-80"
            />
          </div>

          {/* Dark / Light theme toggle near notification */}
          {/* <ThemeToggle /> */}

          {/* Notification dropdown component */}
          <NotificationMenu />

          {/* Admin profile badge with name & role (no dropdown) */}
          <div className="flex items-center gap-2 pl-1">
            {profile.avatar ? (
              <img
                src={profile.avatar}
                alt={adminName}
                referrerPolicy="no-referrer"
                className="h-9 w-9 shrink-0 rounded-full border border-slate-200 object-cover"
              />
            ) : (
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
                {initials}
              </span>
            )}
            <span className="hidden min-w-0 sm:flex sm:flex-col">
              <span className="max-w-36 truncate text-xs font-bold text-slate-800">
                {adminName}
              </span>
              <span className="text-[11px] text-slate-500">Administrator</span>
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default AdminNavbar;
