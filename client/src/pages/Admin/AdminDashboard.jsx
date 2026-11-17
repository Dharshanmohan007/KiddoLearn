import React from "react";
import AdminNavbar from "../../components/Admin/AdminNavbar";
import InstructorApprovalPanel from "../../components/Admin/InstructorApprovalPanel";

export const AdminDashboard = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <AdminNavbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Instructors Approval Panel Component */}
        <InstructorApprovalPanel />
      </main>
    </div>
  );
};

export default AdminDashboard;
