import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import PortalNavbar from "../common/PortalNavbar";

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
      profile={profile}
      role="Instructor"
      profileTo="/instructor/profile"
      onLogout={handleLogout}
    />
  );
};

export default InstructorNavbar;
