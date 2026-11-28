import { Link, useLocation, useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import NotificationMenu from "../common/NotificationMenu";
import ProfileMenu from "../common/ProfileMenu";

const STUDENT_NOTIFICATIONS = [
  {
    id: "sn1",
    title: "New Physics module available",
    message: "Visual derivations for Laws of Motion are ready to explore.",
    time: "5 min ago",
    read: false,
  },
  {
    id: "sn2",
    title: "Weekly Algebra practice quiz",
    message: "Complete 15 timed questions to boost your mastery score.",
    time: "1 hour ago",
    read: false,
  },
  {
    id: "sn3",
    title: "Live doubt session reminder",
    message: "Join Arjun Mehta today at 6:00 PM IST for trigonometry Q&A.",
    time: "3 hours ago",
    read: true,
  },
];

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
      navigate(
        q ? `/student/courses?q=${encodeURIComponent(q)}` : "/student/courses"
      );
    }
  };

  return (
    <header className="sticky top-4 z-30 w-full rounded-2xl border border-slate-200 bg-white px-4 shadow-sm transition-colors sm:px-6">
      <div className="flex h-16 items-center justify-between gap-3 sm:gap-4">
        {/* Left: Brand */}
        <Link to="/student" className="group flex shrink-0 items-center gap-2.5">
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

        {/* Right: Search + Notification + Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Search pill */}
          <form
            onSubmit={handleSearchSubmit}
            className="relative hidden sm:block"
            role="search"
          >
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange?.(e.target.value)}
              placeholder="Search Course..."
              aria-label="Search Course"
              className="h-10 w-44 rounded-full border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#f0440a] focus:outline-none md:w-64 lg:w-80"
            />
          </form>

          {/* Notification dropdown */}
          <NotificationMenu notifications={STUDENT_NOTIFICATIONS} />

          {/* Student profile menu (avatar, name & role matching admin navbar) */}
          <ProfileMenu
            profile={profile}
            role="Student"
            onLogout={handleLogout}
          />
        </div>
      </div>
    </header>
  );
};

export default UserNavbar;
