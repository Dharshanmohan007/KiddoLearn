import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Heart,
  Home,
  LayoutGrid,
  LogOut,
  MessageSquare,
  Scan,
  Users,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const NAV_ITEMS = [
  {
    id: "dashboard",
    label: "Dashboard",
    to: "/student",
    matchPaths: ["/student", "/dashboard"],
    icon: Home,
  },
  {
    id: "courses",
    label: "Courses",
    to: "/student/courses",
    matchPaths: ["/student/courses"],
    icon: LayoutGrid,
  },
  {
    id: "explore",
    label: "Explore",
    to: "/student/courses",
    matchPaths: [],
    icon: Scan,
  },
  {
    id: "messages",
    label: "Messages",
    to: null,
    matchPaths: [],
    icon: MessageSquare,
  },
  {
    id: "community",
    label: "Community",
    to: null,
    matchPaths: [],
    icon: Users,
  },
  {
    id: "saved",
    label: "Saved Courses",
    to: "/student/courses?saved=true",
    matchPaths: [],
    icon: Heart,
  },
];

export const UserSidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const isItemActive = (item) => {
    if (item.id === "saved") {
      return (
        location.pathname === "/student/courses" &&
        new URLSearchParams(location.search).get("saved") === "true"
      );
    }
    if (item.id === "courses") {
      return (
        location.pathname === "/student/courses" &&
        new URLSearchParams(location.search).get("saved") !== "true"
      );
    }
    return item.matchPaths.includes(location.pathname);
  };

  return (
    <>
      {/* Desktop / Tablet Vertical Floating Pill Sidebar */}
      <aside
        aria-label="Student navigation"
        className="hidden md:flex md:w-[64px] md:shrink-0 md:flex-col md:items-center md:justify-between md:rounded-full md:border md:border-slate-100 md:bg-white md:py-4 md:shadow-xs"
      >
        {/* Top neutral emblem */}
        <div className="flex flex-col items-center gap-6">
          <div
            aria-hidden="true"
            className="h-9 w-9 rounded-full bg-[#ECEEEF]"
          />

          <nav className="flex flex-col items-center gap-3">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isItemActive(item);
              const baseClass = `flex h-10 w-10 items-center justify-center rounded-full transition-all duration-150 cursor-pointer ${
                active
                  ? "bg-[#f0440a] text-white shadow-md shadow-[#f0440a]/30"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`;

              if (item.to) {
                return (
                  <Link
                    key={item.id}
                    to={item.to}
                    title={item.label}
                    aria-label={item.label}
                    aria-current={active ? "page" : undefined}
                    className={baseClass}
                  >
                    <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
                  </Link>
                );
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  title={item.label}
                  aria-label={item.label}
                  className={baseClass}
                >
                  <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Logout Action */}
        <button
          type="button"
          onClick={handleLogout}
          title="Log out"
          aria-label="Log out"
          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-red-50 hover:text-[#f0440a]"
        >
          <LogOut className="h-[18px] w-[18px]" strokeWidth={2} />
        </button>
      </aside>

      {/* Mobile Bottom Floating Pill Bar */}
      <nav
        aria-label="Mobile student navigation"
        className="fixed inset-x-4 bottom-4 z-40 flex items-center justify-around rounded-full border border-slate-200 bg-white/95 px-3 py-2 shadow-lg backdrop-blur-md md:hidden"
      >
        {NAV_ITEMS.slice(0, 2).concat(NAV_ITEMS[5]).map((item) => {
          const Icon = item.icon;
          const active = isItemActive(item);
          return (
            <Link
              key={item.id}
              to={item.to || "/student"}
              aria-label={item.label}
              className={`flex h-10 w-10 items-center justify-center rounded-full transition-all ${
                active
                  ? "bg-[#f0440a] text-white shadow-sm shadow-[#f0440a]/25"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
            </Link>
          );
        })}
        <button
          type="button"
          onClick={handleLogout}
          aria-label="Log out"
          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-slate-600 hover:bg-red-50 hover:text-[#f0440a]"
        >
          <LogOut className="h-[18px] w-[18px]" strokeWidth={2} />
        </button>
      </nav>
    </>
  );
};

export default UserSidebar;
