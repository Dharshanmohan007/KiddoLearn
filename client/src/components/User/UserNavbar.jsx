import { Link, useLocation, useNavigate } from "react-router-dom";
import { Bell, Search, Sparkles } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import ProfileMenu from "../common/ProfileMenu";

export const UserNavbar = ({ searchQuery = "", onSearchChange }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const profile = user?.profile || {};

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (location.pathname !== "/student/courses") {
      const q = searchQuery.trim();
      navigate(q ? `/student/courses?q=${encodeURIComponent(q)}` : "/student/courses");
    }
  };

  return (
    <header className="w-full">
      <div className="flex h-16 items-center justify-between gap-3 rounded-full border border-slate-100 bg-white px-4 shadow-xs sm:px-6">
        {/* Brand Mark */}
        <Link to="/student" className="flex shrink-0 items-center gap-2.5 group">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-5 w-5 text-[#f0440a] transition-transform group-hover:scale-105"
            aria-hidden="true"
          >
            <path
              d="M12 3.5L21 19.5H3L12 3.5Z"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          </svg>
          <span className="headfont text-base font-bold tracking-tight text-slate-900 sm:text-lg">
            KiddoLearn
          </span>
        </Link>

        {/* Centered Search Course Pill */}
        <form
          onSubmit={handleSearchSubmit}
          className="hidden max-w-md flex-1 sm:flex"
          role="search"
        >
          <div className="flex h-10 w-full items-center gap-2.5 rounded-full border border-slate-200 bg-white px-4 transition-colors focus-within:border-[#f0440a]">
            <Search className="h-4 w-4 shrink-0 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange?.(e.target.value)}
              placeholder="Search Course"
              aria-label="Search Course"
              className="w-full bg-transparent text-sm text-slate-800 placeholder-slate-400 focus:outline-none"
            />
          </div>
        </form>

        {/* Right Action Icons + Profile Avatar */}
        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            aria-label="Quick recommendations"
            onClick={() => navigate("/student/courses")}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
          >
            <Sparkles className="h-[17px] w-[17px]" strokeWidth={1.9} />
          </button>

          <button
            type="button"
            aria-label="Notifications"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
          >
            <Bell className="h-[17px] w-[17px]" strokeWidth={1.9} />
          </button>

          <ProfileMenu
            profile={profile}
            role="Student"
            onLogout={handleLogout}
            compact
          />
        </div>
      </div>
    </header>
  );
};

export default UserNavbar;
