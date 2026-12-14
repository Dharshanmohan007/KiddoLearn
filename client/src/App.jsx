import { Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ProtectedRoute from "./components/common/ProtectedRoute";

import AuthPage from "./pages/AuthPage";
import UserDashboard from "./pages/User/UserDashboard";
import UserCourses from "./pages/User/UserCourses";
import UserCourseDetails from "./pages/User/UserCourseDetails";
import UserMyLearning from "./pages/User/UserMyLearning";
import UserOnboarding from "./pages/User/UserOnboarding";
import StudentQuizAttempt from "./pages/User/StudentQuizAttempt";
import StudentCourseCertificate from "./pages/User/StudentCourseCertificate";
import InstructorDashboard from "./pages/Instructor/InstructorDashboard";
import InstructorCourses from "./pages/Instructor/InstructorCourses";
import InstructorOpenCourses from "./pages/Instructor/InstructorOpenCourses";
import InstructorOpenCourseDetails from "./pages/Instructor/InstructorOpenCourseDetails";
import InstructorCourseDetails from "./pages/Instructor/InstructorCourseDetails";
import InstructorManageCourses from "./pages/Instructor/InstructorManageCourses";
import InstructorQuizBuilder from "./pages/Instructor/InstructorQuizBuilder";
import InstructorOnboarding from "./pages/Instructor/InstructorOnboarding";
import InstructorStudents from "./pages/Instructor/InstructorStudents";
import InstructorFinance from "./pages/Instructor/InstructorFinance";
import InstructorProfile from "./pages/Instructor/InstructorProfile";
import AdminDashboard from "./pages/Admin/AdminDashboard";
import LandingPage from "./pages/LandingPage.jsx";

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
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<AuthPage />} />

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

        {/* Student Courses Catalog */}
        <Route
          path="/student/courses"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <UserCourses />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/courses/:courseId"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <UserCourseDetails />
            </ProtectedRoute>
          }
        />

        {/* Student My Learning (Purchased & Watched Courses) */}
        <Route
          path="/student/my-learning"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <UserMyLearning />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/my-learning/:courseId"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <UserCourseDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/quizzes/:quizId"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <StudentQuizAttempt />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/courses/:courseId/certificate"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <StudentCourseCertificate />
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

        {/* Instructor Studio (Home, Uploaded Courses, Course Details, Upload & Manage) */}
        <Route
          path="/instructor"
          element={
            <ProtectedRoute allowedRoles={["instructor"]}>
              <InstructorDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/instructor/dashboard"
          element={
            <ProtectedRoute allowedRoles={["instructor"]}>
              <InstructorDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/instructor/courses"
          element={
            <ProtectedRoute allowedRoles={["instructor"]}>
              <InstructorCourses />
            </ProtectedRoute>
          }
        />
        <Route
          path="/instructor/open-courses"
          element={
            <ProtectedRoute allowedRoles={["instructor"]}>
              <InstructorOpenCourses />
            </ProtectedRoute>
          }
        />
        <Route
          path="/instructor/open-courses/:courseId"
          element={
            <ProtectedRoute allowedRoles={["instructor"]}>
              <InstructorOpenCourseDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/instructor/courses/:courseId"
          element={
            <ProtectedRoute allowedRoles={["instructor"]}>
              <InstructorCourseDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/instructor/courses/:courseId/quiz"
          element={
            <ProtectedRoute allowedRoles={["instructor"]}>
              <InstructorQuizBuilder />
            </ProtectedRoute>
          }
        />
        <Route
          path="/instructor/courses/:courseId/lessons/:lessonId/quiz"
          element={
            <ProtectedRoute allowedRoles={["instructor"]}>
              <InstructorQuizBuilder />
            </ProtectedRoute>
          }
        />
        <Route
          path="/instructor/students"
          element={
            <ProtectedRoute allowedRoles={["instructor"]}>
              <InstructorStudents />
            </ProtectedRoute>
          }
        />
        <Route
          path="/instructor/manage"
          element={
            <ProtectedRoute allowedRoles={["instructor"]}>
              <InstructorManageCourses />
            </ProtectedRoute>
          }
        />
        <Route
          path="/instructor/finance"
          element={
            <ProtectedRoute allowedRoles={["instructor"]}>
              <InstructorFinance />
            </ProtectedRoute>
          }
        />
        <Route
          path="/instructor/profile"
          element={
            <ProtectedRoute allowedRoles={["instructor"]}>
              <InstructorProfile />
            </ProtectedRoute>
          }
        />

        {/* Super Admin Control Panel (Approvals & Management) */}
        <Route
          path="/admin/*"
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
