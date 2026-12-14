import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import AdminNavbar from "../../components/Admin/AdminNavbar";
import AdminSidebar from "../../components/Admin/AdminSidebar";
import AdminDashboardHome from "../Admin/AdminDashboardHome.jsx";
import AdminUsers from "../Admin/AdminUsers.jsx";
import AdminUserManagement from "../Admin/AdminUserManagement.jsx";
import AdminCourses from "../Admin/AdminCourses.jsx";
import AdminCreatedCourses from "../Admin/AdminCreatedCourses.jsx";
import AdminCreatedCourseDetails from "../Admin/AdminCreatedCourseDetails.jsx";
import AdminLessonApproval from "../Admin/AdminLessonApproval.jsx";
import AdminFinance from "../Admin/AdminFinance.jsx";
import AdminInstructorDetails from "../Admin/AdminInstructorDetails.jsx";
import AdminUserDetails from "../Admin/AdminUserDetails.jsx";
import AdminCourseDetails from "../Admin/AdminCourseDetails.jsx";
import AdminLessonApprovalDetails from "../Admin/AdminLessonApprovalDetails.jsx";

const TAB_PAGES = {
  home: AdminDashboardHome,
  users: AdminUsers,
  "user-management": AdminUserManagement,
  courses: AdminCourses,
  "admin-courses": AdminCreatedCourses,
  "lesson-approval": AdminLessonApproval,
  finance: AdminFinance,
};

function getRouteInfo(pathname) {
  const segments = pathname.replace(/^\/admin\/?/, "").split("/").filter(Boolean);
  const tab = segments[0] && TAB_PAGES[segments[0]] ? segments[0] : "home";
  const detailId =
    (tab === "users" ||
      tab === "user-management" ||
      tab === "courses" ||
      tab === "admin-courses" ||
      tab === "lesson-approval") &&
    segments[1]
      ? segments[1]
      : null;
  return { tab, detailId };
}

export const AdminDashboard = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState("");

  const { tab: activeTab, detailId } = getRouteInfo(location.pathname);

  const handleTabChange = (tab) => {
    navigate(tab === "home" ? "/admin/dashboard" : `/admin/${tab}`);
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const ActivePage = TAB_PAGES[activeTab] || AdminDashboardHome;

  return (
    <div className="min-h-screen bg-slate-50 p-3 pb-24 transition-colors sm:p-4 md:pb-4 lg:p-5">
      <div className="mx-auto flex w-full max-w-[1600px] items-start gap-3 sm:gap-4 lg:gap-3">
        {/* Left floating icon-only pill sidebar */}
        <AdminSidebar
          activeTab={activeTab}
          onTabChange={handleTabChange}
          onLogout={handleLogout}
        />

        {/* Right main column: floating pill navbar + workspace */}
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <AdminNavbar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />

          <main
            className={
              activeTab === "home" && !detailId
                ? "w-full lg:h-[calc(100vh-120px)]"
                : "w-full h-[calc(100vh-160px)] lg:h-[calc(100vh-120px)] overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-sm transition-colors"
            }
          >
            {detailId && activeTab === "users" ? (
              <AdminInstructorDetails instructorId={detailId} />
            ) : detailId && activeTab === "user-management" ? (
              <AdminUserDetails userId={detailId} />
            ) : detailId && activeTab === "courses" ? (
              <AdminCourseDetails courseId={detailId} />
            ) : detailId && activeTab === "admin-courses" ? (
              <AdminCreatedCourseDetails courseId={detailId} />
            ) : detailId && activeTab === "lesson-approval" ? (
              <AdminLessonApprovalDetails courseId={detailId} />
            ) : (
              <ActivePage searchQuery={searchQuery} onTabChange={handleTabChange} />
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
