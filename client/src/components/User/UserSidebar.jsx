import { useLocation, useNavigate } from "react-router-dom";
import {
  BookOpen,
  GraduationCap,
  Heart,
  Home,
  LayoutGrid,
  MessageSquare,
  Scan,
  Users,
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
