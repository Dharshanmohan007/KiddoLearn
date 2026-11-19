import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import ThemeToggle from "../common/ThemeToggle";
import ProfileMenu from "../common/ProfileMenu";

export const AdminNavbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const profile = user?.profile || {};

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand with Admin Portal Badge */}
        <div className="flex items-center gap-3">
          <Link to="/admin" className="flex items-center gap-2.5 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-900/15 transition-transform group-hover:scale-105">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-extrabold tracking-tight text-slate-900">
                  Kiddo<span className="text-indigo-600">Learn</span>
                </span>
              
              </div>
              <p className="text-[11px] text-slate-400 font-medium -mt-0.5">
                Administration
              </p>
            </div>
          </Link>
        </div>

        {/* Admin Profile & Logout */}
        <div className="flex items-center gap-3 sm:gap-4">
          <ThemeToggle />
          <ProfileMenu profile={profile} role="Administrator" onLogout={handleLogout} />
        </div>
      </div>
    </header>
  );
};

export default AdminNavbar;
