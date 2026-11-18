import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogOut, BookOpen } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export const UserNavbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const profile = user?.profile || {};
  const [imageError, setImageError] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand with Kid-friendly Student Portal Badge */}
        <div className="flex items-center gap-3">
          <Link to="/student" className="flex items-center gap-2.5 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-900/15 transition-transform group-hover:scale-105">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-black text-xl text-slate-800 tracking-tight">
                  Kiddo<span className="text-indigo-600">Learn</span>
                </span>
                <span className="rounded-full border border-indigo-100 bg-indigo-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-700">
                  Student Portal
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium -mt-0.5">
                Student learning portal
              </p>
            </div>
          </Link>
        </div>

  

        {/* Student Profile & Logout */}
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="flex items-center gap-2.5">
            {profile.avatar && !imageError ? (
              <img
                src={profile.avatar}
                alt="Avatar"
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="h-9 w-9 rounded-full border border-slate-200 object-cover shadow-xs"
              />
            ) : (
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
                {profile.firstName ? profile.firstName[0].toUpperCase() : "S"}
              </div>
            )}

            <div className="hidden sm:flex flex-col text-left">
              <span className="text-xs font-bold text-slate-800 leading-tight">
                {profile.firstName} {profile.lastName}
              </span>
              <span className="text-[11px] font-medium text-slate-500">
                Student
              </span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            title="Sign out of student account"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 focus:outline-none focus:ring-4 focus:ring-rose-100"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default UserNavbar;
