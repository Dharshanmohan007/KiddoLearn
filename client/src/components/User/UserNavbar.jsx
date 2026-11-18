import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogOut, BookOpen, Flame, Sparkles, GraduationCap, Trophy } from "lucide-react";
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
  console.log(user)

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-sky-100 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand with Kid-friendly Student Portal Badge */}
        <div className="flex items-center gap-3">
          <Link to="/student" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-sky-500 via-indigo-500 to-amber-400 flex items-center justify-center text-white text-xl shadow-md shadow-sky-500/20 group-hover:scale-105 transition-transform">
              🚀
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-black text-xl text-slate-800 tracking-tight">
                  Kiddo<span className="text-sky-600">Learn</span>
                </span>
                <span className="text-[10px] font-black uppercase tracking-wider bg-sky-100 text-sky-800 border border-sky-200 px-2 py-0.5 rounded-full">
                  Student Portal
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium -mt-0.5">
                1st - 12th Std Learning Hub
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
                className="w-9 h-9 rounded-full object-cover border-2 border-sky-300 shadow-xs"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-sky-400 to-indigo-500 text-white font-bold text-sm flex items-center justify-center shadow-xs">
                {profile.firstName ? profile.firstName[0].toUpperCase() : "S"}
              </div>
            )}

            <div className="hidden sm:flex flex-col text-left">
              <span className="text-xs font-bold text-slate-800 leading-tight">
                {profile.firstName} {profile.lastName}
              </span>
              <span className="text-[11px] font-semibold text-sky-600">
                Student
              </span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            title="Sign out of student account"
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

export default UserNavbar;
