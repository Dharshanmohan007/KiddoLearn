import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogOut, ShieldCheck, Users, CheckCircle2, Lock } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export const AdminNavbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const profile = user?.profile || {};

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-purple-100 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand with Admin Portal Badge */}
        <div className="flex items-center gap-3">
          <Link to="/admin" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-sky-500 flex items-center justify-center text-white text-xl shadow-md shadow-purple-600/20 group-hover:scale-105 transition-transform">
              🛡️
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-black text-xl text-slate-800 tracking-tight">
                  Kiddo<span className="text-purple-600">Learn</span>
                </span>
                <span className="text-[10px] font-black uppercase tracking-wider bg-purple-100 text-purple-900 border border-purple-200 px-2 py-0.5 rounded-full">
                  Admin Portal
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium -mt-0.5">
                Super Admin Control Panel
              </p>
            </div>
          </Link>
        </div>

        {/* Admin Profile & Logout */}
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-600 text-white font-bold text-sm flex items-center justify-center shadow-xs">
              <ShieldCheck className="w-4 h-4" />
            </div>

            <div className="hidden sm:flex flex-col text-left">
              <span className="text-xs font-bold text-slate-800 leading-tight">
                {profile.firstName || "Super"} {profile.lastName || "Admin"}
              </span>
              <span className="text-[11px] font-semibold text-purple-700">
                Administrator
              </span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            title="Sign out of admin console"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all cursor-pointer border border-slate-200"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default AdminNavbar;
