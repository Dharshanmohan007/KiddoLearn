import { useLocation, useNavigate } from "react-router-dom";
import {
  Briefcase,
  Home,
  LayoutGrid,
  Users,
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
    id: "open-courses",
    label: "Open Courses",
    to: "/instructor/open-courses",
    matchPaths: ["/instructor/open-courses"],
    icon: Briefcase,
  },
  {
    id: "students",
    label: "Students",
    to: "/instructor/students",
    matchPaths: ["/instructor/students"],
    icon: Users,
  },
  {
    id: "finance",
    label: "Finance",
    to: "/instructor/finance",
    matchPaths: ["/instructor/finance"],
    icon: Wallet,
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
