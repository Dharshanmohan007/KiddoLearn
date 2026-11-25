import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ProtectedRoute from "./components/common/ProtectedRoute";

import AuthPage from "./pages/AuthPage";
import UserDashboard from "./pages/User/UserDashboard";
import UserOnboarding from "./pages/User/UserOnboarding";
import InstructorDashboard from "./pages/Instructor/InstructorDashboard";
import InstructorOnboarding from "./pages/Instructor/InstructorOnboarding";
import AdminDashboard from "./pages/Admin/AdminDashboard";

export default function App() {
  return (
    <>
      <ToastContainer
        position="top-right"
        autoClose={3500}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
      <Routes>
        {/* Public Host Auth Page (Login, Register, Forgot Password, Google Login) */}
        <Route path="/" element={<AuthPage />} />

        {/* Student Onboarding */}
        <Route
          path="/student/onboarding"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <UserOnboarding />
            </ProtectedRoute>
          }
        />

        {/* Student Learning Portal (Grade 1 - 12) */}
        <Route
          path="/student"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <UserDashboard />
            </ProtectedRoute>
          }
        />
        {/* Also map /dashboard to /student for convenience */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <UserDashboard />
            </ProtectedRoute>
          }
        />

        {/* Instructor Onboarding */}
        <Route
          path="/instructor/onboarding"
          element={
            <ProtectedRoute allowedRoles={["instructor"]}>
              <InstructorOnboarding />
            </ProtectedRoute>
          }
        />

        {/* Instructor Studio (With Waiting For Admin Approval Popup if unverified) */}
        <Route
          path="/instructor"
          element={
            <ProtectedRoute allowedRoles={["instructor"]}>
              <InstructorDashboard />
            </ProtectedRoute>
          }
        />

        {/* Super Admin Control Panel (Approvals & Management) */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
