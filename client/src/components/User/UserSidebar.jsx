import { useLocation, useNavigate } from "react-router-dom";
import {
  Bookmark,
  BookOpen,
  GraduationCap,
  Home,
  LayoutGrid,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import PortalSidebar from "../common/PortalSidebar";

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
    id: "saved",
    label: "Saved Courses",
    to: "/student/courses?saved=true",
    matchPaths: [],
    icon: Bookmark,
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

  const mobileNavItems = NAV_ITEMS;

  return (
    <PortalSidebar
      navItems={NAV_ITEMS}
      mobileNavItems={mobileNavItems}
      isItemActive={isItemActive}
      onLogout={handleLogout}
      portalTitle="Student Portal"
      PortalIcon={GraduationCap}
      ariaLabel="Student navigation"
      mobileAriaLabel="Mobile student navigation"
      defaultMobileRoute="/student"
    />
  );
};

export default UserSidebar;
