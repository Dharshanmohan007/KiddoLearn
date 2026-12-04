import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import PortalNavbar from "../common/PortalNavbar";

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
      profile={profile}
      role="Student"
      onLogout={handleLogout}
    />
  );
};

export default UserNavbar;
