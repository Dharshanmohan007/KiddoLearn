import React from "react";
import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import UserNavbar from "../../components/User/UserNavbar";

export const UserDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const profile = user?.profile || {};
  const handleLogout = () => {
    logout();
    navigate("/");
  };
  console.log(user.role);
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <UserNavbar />
     
    </div>
  );
};

export default UserDashboard;
