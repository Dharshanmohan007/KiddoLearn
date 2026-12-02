import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Globe,
  MapPin,
  RefreshCw,
  User,
  XCircle,
} from "lucide-react";
import { normalizeCourse } from "../../utils/courseNormalizer";
import UserOverviewTab from "./UserOverviewTab";
import UserCoursesTab from "./UserCoursesTab";
import UserActivityTab from "./UserActivityTab";

const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:9005/api";

const CUT_BOX =
  "[clip-path:polygon(8%_0,100%_0,100%_74%,92%_100%,0_100%,0_26%)]";

export default function UserDetailsCard({
  student,
  loading = false,
  actionLoading = false,
  onToggleAccess,
  fallbackBackTo = "/admin/user-management",
}) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("profile");
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [learningLoading, setLearningLoading] = useState(false);

  const profile = student?.profile || {};
  const isAllowed = student?.isActive !== false;
  const fullName =
    `${profile.firstName || ""} ${profile.lastName || ""}`.trim() ||
    student?.name ||
    "Student Profile";

  useEffect(() => {
    const studentId = student?.id || student?._id;
    if (!studentId) {
      setEnrolledCourses([]);
      setTransactions([]);
      return;
    }

    let active = true;
    const fetchStudentLearning = async () => {
      setLearningLoading(true);
      try {
        const token = localStorage.getItem("kiddo_key");
        const res = await fetch(
          `${API_URL}/admin/students/${encodeURIComponent(studentId)}/learning`,
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );
        const data = await res.json();
        if (active && res.ok && data.success && data.data) {
          const txList = data.data.transactions || [];
          const enrList = data.data.enrollments || [];

          const mappedCourses = enrList
            .filter((e) => e.course)
            .map((enr) => {
              const norm = normalizeCourse(enr.course);
              const matchingTxs = txList.filter(
                (t) =>
                  t.status === "success" &&
                  String(t.course?._id || t.course) === String(norm.id)
              );
              const totalPaid = matchingTxs.reduce(
                (sum, t) => sum + (Number(t.amount) || 0),
                0
              );
              return {
                ...norm,
                progress: enr.progressPercentage ?? 0,
                completedVideosCount: enr.completedVideosCount ?? 0,
                totalVideosCount: enr.totalVideosCount ?? 0,
                purchaseType:
                  enr.accessType === "full"
                    ? "Full Course"
                    : `${enr.unlockedLessons?.length || 1} Chapter(s)`,
                amountPaid:
                  totalPaid > 0
                    ? `₹${totalPaid.toLocaleString("en-IN")}`
                    : norm.price,
              };
            });

          setEnrolledCourses(mappedCourses);
          setTransactions(txList);
        }
      } catch (err) {
        console.error("Failed to fetch student learning data:", err);
      } finally {
        if (active) setLearningLoading(false);
      }
    };

    fetchStudentLearning();
    return () => {
      active = false;
    };
  }, [student?.id, student?._id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-sm text-slate-400">
        <RefreshCw className="mb-2 h-6 w-6 animate-spin text-[#f0440a]" />
        Loading user profile...
      </div>
    );
  }

  if (!student) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center">
        <p className="text-sm font-medium text-slate-600">
          User record not found.
        </p>
        <Link
          to={fallbackBackTo}
          className={`mt-4 inline-flex items-center gap-1.5 bg-[#f0440a] px-4 py-2 text-xs font-bold text-white ${CUT_BOX}`}
        >
          Return to User Management
        </Link>
      </div>
    );
  }

  const handleOpenCourse = (course) => {
    navigate(`/admin/courses/${course.id}`, { state: { course } });
  };

  const joinedLabel = student.createdAt
    ? `Joined ${new Date(student.createdAt).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      })}`
    : "Joined Recently";

  const tabs = [
    { id: "profile", label: "Profile View", icon: User },
    {
      id: "courses",
      label: "My Courses",
      icon: BookOpen,
      count: enrolledCourses.length,
    },
    { id: "activity", label: "Activity", icon: Clock },
  ];

  return (
    <div className="min-w-0 space-y-3">
      {/* 1. Profile Header Card */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            {/* Avatar */}
            <div className="relative h-20 w-20 shrink-0 rounded-2xl border border-slate-200 bg-slate-100 shadow-xs sm:h-24 sm:w-24">
              {profile.avatar ? (
                <img
                  src={profile.avatar}
                  alt={fullName}
                  className="h-full w-full rounded-2xl object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center rounded-2xl bg-gradient-to-br from-[#f0440a] to-[#ff7650] text-white">
                  <User className="h-10 w-10" />
                </div>
              )}

              <span
                className={`absolute -bottom-1.5 -right-1.5 grid h-7 w-7 place-items-center rounded-full border-2 border-white shadow-xs ${
                  isAllowed
                    ? "bg-emerald-600 text-white"
                    : "bg-red-600 text-white"
                }`}
              >
                {isAllowed ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : (
                  <XCircle className="h-3.5 w-3.5" />
                )}
              </span>
            </div>

            {/* Name, Status Badge & Subtitle */}
            <div className="min-w-0 pt-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="headfont text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  {fullName}
                </h1>

                {isAllowed ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-800">
                    <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                    Active Student
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-red-800">
                    <XCircle className="h-3 w-3 text-red-600" />
                    Access Removed
                  </span>
                )}
              </div>

              <p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">
                {profile.grade || profile.gradeLevel
                  ? `${profile.grade || profile.gradeLevel} Learner${
                      profile.board ? ` • ${profile.board}` : ""
                    }`
                  : "Learnix Student Account"}
              </p>

              <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#f0440a]" />
                  {profile.address || profile.city || "Bengaluru, India"}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Globe className="h-3.5 w-3.5 text-[#f0440a]" />
                  {Array.isArray(profile.languages) &&
                  profile.languages.length > 0
                    ? profile.languages.join(", ")
                    : "English, Hindi"}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[#f0440a]" />
                  {joinedLabel}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-[#f0440a]" />
                  {student.lastLogin
                    ? `Last login ${new Date(student.lastLogin).toLocaleDateString()}`
                    : "Last login: No login yet"}
                </span>
              </div>
            </div>
          </div>

          {/* Access Toggle Action */}
          {onToggleAccess && (
            <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
              <button
                type="button"
                disabled={actionLoading}
                onClick={() => onToggleAccess(!isAllowed)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition disabled:opacity-50 ${
                  isAllowed
                    ? "border border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                    : "bg-emerald-600 text-white shadow-xs hover:bg-emerald-700"
                }`}
              >
                {isAllowed ? (
                  <>
                    <XCircle className="h-3.5 w-3.5" />
                    Remove Access
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Allow Access
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 2. Pill Tab Bar (2 Tabs: Profile View & My Courses) */}
      <nav
        aria-label="User profile sections"
        className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-200 bg-white p-2 shadow-xs"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
                isActive
                  ? "bg-[#f0440a] text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Icon
                className={`h-4 w-4 ${
                  isActive ? "text-[#ffffff]" : "text-slate-400"
                }`}
              />
              <span>{tab.label}</span>
              {typeof tab.count === "number" && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    isActive
                      ? "bg-[#ffffff] text-[#f0440a]"
                      : "bg-slate-100 text-slate-800"
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* 3. Tab Panels */}
      {activeTab === "profile" && (
        <UserOverviewTab
          student={student}
          courses={enrolledCourses}
          loading={learningLoading}
          onViewAllCourses={() => setActiveTab("courses")}
          onOpenCourse={handleOpenCourse}
        />
      )}

      {activeTab === "courses" && (
        <UserCoursesTab
          courses={enrolledCourses}
          loading={learningLoading}
          onOpenCourse={handleOpenCourse}
        />
      )}

      {activeTab === "activity" && (
        <UserActivityTab
          student={student}
          courses={enrolledCourses}
          transactions={transactions}
        />
      )}
    </div>
  );
}
