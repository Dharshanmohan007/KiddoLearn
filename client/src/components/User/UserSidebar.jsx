import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  BookOpen,
  GraduationCap,
  Heart,
  Home,
  LayoutGrid,
  LogOut,
  MessageSquare,
  Power,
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
    id: "my-learning",
    label: "My Learning",
    to: "/student/my-learning",
    matchPaths: ["/student/my-learning"],
    icon: BookOpen,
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
        location.pathname.startsWith("/student/courses") &&
        new URLSearchParams(location.search).get("saved") !== "true"
      );
    }
    if (item.id === "my-learning") {
      return location.pathname.startsWith("/student/my-learning");
    }
    return item.matchPaths.includes(location.pathname);
  };

  const mobileNavItems = [
    NAV_ITEMS[0],
    NAV_ITEMS[1],
    NAV_ITEMS[2],
    NAV_ITEMS[6],
  ];

  return (
    <>
      {/* Desktop / Tablet floating pill sidebar (icon-only, non-expanding, hover tooltips) */}
      <aside
        aria-label="Student navigation"
        className="sticky top-4 z-50 hidden h-[calc(100vh-2rem)] w-16 shrink-0 flex-col items-center justify-between rounded-full border border-slate-200 bg-white py-4 shadow-sm transition-colors md:flex"
      >
        {/* Top subtle emblem */}
        <div
          className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-500"
          title="Student Portal"
        >
          <GraduationCap className="h-5 w-5" />
        </div>

        {/* Center nav links (icon-only + hover tooltip) */}
        <nav className="flex flex-col items-center gap-2.5 lg:gap-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isItemActive(item);
            const baseClass = `flex h-10 w-10 lg:h-11 lg:w-11 cursor-pointer items-center justify-center rounded-full transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              active
                ? "bg-[#f0440a] text-white shadow-[0_8px_20px_rgba(240,68,10,0.35)]"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`;

            return (
              <div key={item.id} className="group relative flex items-center">
                {item.to ? (
                  <Link
                    to={item.to}
                    aria-label={item.label}
                    aria-current={active ? "page" : undefined}
                    className={baseClass}
                  >
                    <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
                  </Link>
                ) : (
                  <button
                    type="button"
                    aria-label={item.label}
                    className={baseClass}
                  >
                    <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
                  </button>
                )}

                {/* Hover tooltip */}
                <span
                  role="tooltip"
                  className="pointer-events-none absolute left-full z-50 ml-3 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition-all duration-150 translate-x-[-4px] group-hover:translate-x-0 group-hover:opacity-100 group-focus-within:translate-x-0 group-focus-within:opacity-100"
                >
                  {item.label}
                </span>
              </div>
            );
          })}
        </nav>

        {/* Bottom logout button */}
        <div className="group relative flex items-center">
          <button
            type="button"
            onClick={handleLogout}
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
        aria-label="Mobile student navigation"
        className="fixed inset-x-4 bottom-4 z-40 flex items-center justify-around rounded-full border border-slate-200 bg-white px-3 py-2 shadow-lg md:hidden"
      >
        {mobileNavItems.map((item) => {
          const Icon = item.icon;
          const active = isItemActive(item);
          return (
            <Link
              key={item.id}
              to={item.to || "/student"}
              aria-label={item.label}
              aria-current={active ? "page" : undefined}
              className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-all ${
                active
                  ? "bg-[#f0440a] text-white shadow-md shadow-indigo-900/20"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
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
          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#f0440a]/20 text-[#f0440a] transition-colors hover:bg-indigo-50"
        >
          <Power className="h-[18px] w-[18px]" strokeWidth={2} />
        </button>
      </nav>
    </>
  );
};

export default UserSidebar;
