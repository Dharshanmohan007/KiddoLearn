import { useMemo, useState } from "react";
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
import { ADMIN_SAMPLE_COURSES as SAMPLE_COURSES } from "../../services/instructorCourseService";
import { normalizeCourse } from "../../utils/courseNormalizer";
import InstructorOverviewTab from "./InstructorOverviewTab";
import InstructorCoursesTab from "./InstructorCoursesTab";
import InstructorActivityTab from "./InstructorActivityTab";

const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:9005/api";

const CUT_BOX =
  "[clip-path:polygon(8%_0,100%_0,100%_74%,92%_100%,0_100%,0_26%)]";

export default function InstructorDetailsCard({
  instructor,
  loading = false,
  actionLoading = false,
  onApprove,
  onReject,
  fallbackBackTo = "/admin/users",
  fallbackBackLabel = "Return to Users",
  courses: customCourses,
  onOpenCourse,
}) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");
  const [instructorCourses, setInstructorCourses] = useState([]);
  const [coursesLoading, setCoursesLoading] = useState(false);

  const profile = instructor?.profile || {};
  const fullName =
    `${profile.firstName || ""} ${profile.lastName || ""}`.trim() ||
    instructor?.name ||
    "Instructor Details";

  const status =
    instructor?.approvalStatus ||
    instructor?.status ||
    (instructor?.isApproved || instructor?.isVerified ? "approved" : "pending");

  const instructorCourses = useMemo(() => {
    if (Array.isArray(customCourses)) {
      return customCourses;
    }
    const matched = SAMPLE_COURSES.filter(
      (c) => c.instructor.toLowerCase() === fullName.toLowerCase(),
    );
    if (matched.length > 0) return matched;
    return SAMPLE_COURSES.slice(0, 3).map((c) => ({
      ...c,
      instructor: fullName,
    }));
  }, [customCourses, fullName]);
  useEffect(() => {
    const instId = instructor?.id || instructor?._id;
    if (!instId) {
      setInstructorCourses([]);
      return;
    }
    let active = true;
    const fetchInstructorCourses = async () => {
      setCoursesLoading(true);
      try {
        const token = localStorage.getItem("kiddo_key");
        const res = await fetch(
          `${API_URL}/courses/admin?instructor=${encodeURIComponent(instId)}`,
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );
        const data = await res.json();
        if (active && res.ok && data.success) {
          setInstructorCourses(
            (data.data || []).map(normalizeCourse).filter(Boolean)
          );
        }
      } catch (err) {
        console.error("Failed to fetch instructor courses:", err);
      } finally {
        if (active) setCoursesLoading(false);
      }
    };

    fetchInstructorCourses();
    return () => {
      active = false;
    };
  }, [instructor?.id, instructor?._id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-sm text-slate-400">
        <RefreshCw className="mb-2 h-6 w-6 animate-spin text-[#f0440a]" />
        Loading instructor profile...
      </div>
    );
  }

  if (!instructor) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center">
        <p className="text-sm font-medium text-slate-600">
          Instructor record not found.
        </p>
        <Link
          to={fallbackBackTo}
          className={`mt-4 inline-flex items-center gap-1.5 bg-[#f0440a] px-4 py-2 text-xs font-bold text-white ${CUT_BOX}`}
        >
          {fallbackBackLabel}
        </Link>
      </div>
    );
  }

  const handleOpenCourse = (course) => {
    if (onOpenCourse) {
      onOpenCourse(course);
      return;
    }
    navigate(`/admin/courses/${course.id}`, { state: { course } });
  };

  const joinedLabel = instructor.createdAt
    ? `Joined ${new Date(instructor.createdAt).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      })}`
    : "Joined Recently";

  const tabs = [
    { id: "overview", label: "Profile Overview", icon: User },
    {
      id: "courses",
      label: "Courses",
      icon: BookOpen,
      count: instructorCourses.length,
    },
    { id: "activity", label: "Activity", icon: Clock },
  ];

  return (
    <div className="min-w-0 space-y-3">
      {/* 1. Hero Profile Banner Card (Image 1 layout in Learnix palette) */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="relative h-24 bg-[#0a0605] px-5 pt-4 sm:h-24 sm:px-7">
          <p className="relative text-[10px] font-semibold uppercase tracking-[0.14em] text-[#ff5a2a]">
            Instructor Profile
          </p>
        </div>

        <div className="px-5 pb-5 sm:px-7 sm:pb-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              {/* Overlapping Avatar */}
              <div className="relative -mt-12 h-24 w-24 shrink-0 rounded-2xl border-4 border-white bg-slate-100 shadow-md sm:-mt-14 sm:h-28 sm:w-28">
                {profile.avatar ? (
                  <img
                    src={profile.avatar}
                    alt={fullName}
                    className="h-full w-full rounded-xl object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center rounded-xl bg-gradient-to-br from-[#f0440a] to-[#ff7650] text-white">
                    <User className="h-10 w-10" />
                  </div>
                )}

                <span
                  className={`absolute -bottom-1.5 -right-1.5 grid h-7 w-7 place-items-center rounded-full border-2 border-white shadow-xs ${
                    status === "approved"
                      ? "bg-emerald-600 text-white"
                      : status === "rejected"
                        ? "bg-red-600 text-white"
                        : "bg-amber-500 text-white"
                  }`}
                >
                  {status === "approved" ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : status === "rejected" ? (
                    <XCircle className="h-3.5 w-3.5" />
                  ) : (
                    <Clock className="h-3.5 w-3.5" />
                  )}
                </span>
              </div>

              {/* Name, Status Badge & Subtitle */}
              <div className="min-w-0 pt-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="headfont text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                    {fullName}
                  </h1>

                  {status === "pending" && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-800">
                      <Clock className="h-3 w-3 text-amber-600" />
                      Pending Review
                    </span>
                  )}
                  {status === "rejected" && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-red-800">
                      <XCircle className="h-3 w-3 text-red-600" />
                      Rejected
                    </span>
                  )}
                </div>

                <p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">
                  {profile.subjectSpecialization ||
                    profile.qualifications ||
                    instructor.qualification ||
                    "Subject Matter Expert & Curriculum Educator"}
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
                </div>
              </div>
            </div>

            {/* Approve / Reject Actions */}
            {(onApprove || onReject) && (
              <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                {onApprove && status !== "approved" && (
                  <button
                    type="button"
                    disabled={actionLoading}
                    onClick={onApprove}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Approve
                  </button>
                )}
                {onReject && status !== "rejected" && (
                  <button
                    type="button"
                    disabled={actionLoading}
                    onClick={onReject}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Reject
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. Pill Tab Bar (Image 2 layout in Learnix palette) */}
      <nav
        aria-label="Instructor profile sections"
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
      {activeTab === "overview" && (
        <InstructorOverviewTab
          instructor={instructor}
          courses={instructorCourses}
          coursesLoading={coursesLoading}
          onViewAllCourses={() => setActiveTab("courses")}
          onOpenCourse={handleOpenCourse}
        />
      )}

      {activeTab === "courses" && (
        <InstructorCoursesTab
          courses={instructorCourses}
          loading={coursesLoading}
          onOpenCourse={handleOpenCourse}
        />
      )}

      {activeTab === "activity" && (
        <InstructorActivityTab
          instructor={instructor}
          courses={instructorCourses}
        />
      )}
    </div>
  );
}
