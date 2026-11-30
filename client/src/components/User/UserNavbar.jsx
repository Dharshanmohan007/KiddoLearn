import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import PortalNavbar from "../common/PortalNavbar";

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
    <PortalNavbar
      brandTo="/student"
      searchQuery={searchQuery}
      onSearchChange={onSearchChange}
      onSearchSubmit={handleSearchSubmit}
      searchPlaceholder="Search Course..."
      searchAriaLabel="Search Course"
      notifications={STUDENT_NOTIFICATIONS}
      profile={profile}
      role="Student"
      onLogout={handleLogout}
    />
  );
};

export default UserNavbar;
