import { useLocation, useNavigate } from "react-router-dom";
import {
  Briefcase,
  FolderKanban,
  Home,
  LayoutGrid,
  UserRound,
  Video,
  Wallet,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import PortalSidebar from "../common/PortalSidebar";

const NAV_ITEMS = [
  {
    id: "home",
    label: "Home",
    to: "/instructor",
    matchPaths: ["/instructor", "/instructor/dashboard"],
    icon: Home,
  },
  {
    id: "courses",
    label: "Courses",
    to: "/instructor/courses",
    matchPaths: ["/instructor/courses"],
    icon: LayoutGrid,
  },
  {
    id: "manage",
    label: "Manage Courses",
    to: "/instructor/manage",
    matchPaths: ["/instructor/manage"],
    icon: FolderKanban,
  },
  {
    id: "upload",
    label: "Upload Video",
    to: "/instructor/manage?tab=upload",
    matchPaths: [],
    icon: Video,
  },
  {
    id: "finance",
    label: "Finance",
    to: "/instructor/finance",
    matchPaths: ["/instructor/finance"],
    icon: Wallet,
  },
  {
    id: "profile",
    label: "Profile",
    to: "/instructor/profile",
    matchPaths: ["/instructor/profile"],
    icon: UserRound,
  },
];

export const InstructorSidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const isItemActive = (item) => {
    if (item.id === "upload") {
      return (
        location.pathname === "/instructor/manage" &&
        new URLSearchParams(location.search).get("tab") === "upload"
      );
    }
    if (item.id === "manage") {
      return (
        location.pathname === "/instructor/manage" &&
        new URLSearchParams(location.search).get("tab") !== "upload"
      );
    }
    if (item.id === "courses") {
      return location.pathname.startsWith("/instructor/courses");
    }
    return item.matchPaths.includes(location.pathname);
  };

  return (
    <PortalSidebar
      navItems={NAV_ITEMS}
      mobileNavItems={NAV_ITEMS}
      isItemActive={isItemActive}
      onLogout={handleLogout}
      portalTitle="Instructor Studio"
      PortalIcon={Briefcase}
      ariaLabel="Instructor navigation"
      mobileAriaLabel="Mobile instructor navigation"
      defaultMobileRoute="/instructor"
    />
  );
};

export default InstructorSidebar;
