import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import PortalNavbar from "../common/PortalNavbar";

const INSTRUCTOR_NOTIFICATIONS = [
  {
    id: "in1",
    title: "New student enrollment",
    message: "14 students joined your Board Exam Mastery batch today.",
    time: "8 min ago",
    read: false,
  },
  {
    id: "in2",
    title: "Lesson video published",
    message: "Trigonometric Identities walkthrough is now live for learners.",
    time: "1 hour ago",
    read: false,
  },
  {
    id: "in3",
    title: "Weekly educator summary",
    message: "Your courses maintained a 4.8 average rating this week.",
    time: "Yesterday",
    read: true,
  },
];

export const InstructorNavbar = ({ searchQuery = "", onSearchChange }) => {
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
    if (location.pathname !== "/instructor/courses") {
      const q = searchQuery.trim();
      navigate(
        q
          ? `/instructor/courses?q=${encodeURIComponent(q)}`
          : "/instructor/courses"
      );
    }
  };

  return (
    <PortalNavbar
      brandTo="/instructor"
      searchQuery={searchQuery}
      onSearchChange={onSearchChange}
      onSearchSubmit={handleSearchSubmit}
      searchPlaceholder="Search Courses..."
      searchAriaLabel="Search Instructor Courses"
      notifications={INSTRUCTOR_NOTIFICATIONS}
      profile={profile}
      role="Instructor"
      profileTo="/instructor/profile"
      onLogout={handleLogout}
    />
  );
};

export default InstructorNavbar;
