import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Check, Edit3, RefreshCw, X } from "lucide-react";
import Breadcrumbs from "../../components/common/Breadcrumbs";
import CourseDetailsSidebarCard from "../../components/Admin/CourseDetailsSidebarCard";
import CourseVideoModal from "../../components/common/CourseVideoModal";
import CreateCourseModal from "../../components/Instructor/CreateCourseModal";
import {
  buildCourseApiPayload,
  updateInstructorCourseApi,
} from "../../services/instructorApiService";
import { normalizeCourse } from "../../utils/courseNormalizer";

const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:9005/api";

const STATUS_BADGE = {
  approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
  pending: "bg-amber-50 text-amber-800 border-amber-200",
};

export default function AdminCreatedCourseDetails({ courseId }) {
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  const loadData = useCallback(async () => {
    if (!courseId) return;
    const token = localStorage.getItem("kiddo_key");
    const headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
    const [courseRes, appsRes] = await Promise.all([
      fetch(`${API_URL}/courses/${courseId}`, { headers }),
      fetch(`${API_URL}/courses/${courseId}/applications`, { headers }),
    ]);
    const [courseJson, appsJson] = await Promise.all([
      courseRes.json(),
      appsRes.json(),
    ]);
    if (courseRes.ok && courseJson.data) {
      setCourse(normalizeCourse(courseJson.data));
    }
    if (appsRes.ok && Array.isArray(appsJson.data)) {
      setApplications(appsJson.data);
    }
  }, [courseId]);

  useEffect(() => {
    let active = true;
    loadData()
      .catch((err) => {
        if (active) toast.error(err.message || "Failed to load course details");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [loadData]);

  const handleAction = async (applicationId, action) => {
    setActionLoadingId(applicationId);
    try {
      const token = localStorage.getItem("kiddo_key");
      const res = await fetch(
        `${API_URL}/courses/${courseId}/applications/${applicationId}/${action}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || `Failed to ${action}`);
      toast.success(
        action === "approve"
          ? "Instructor assigned to course!"
          : "Application rejected."
      );
      await loadData();
    } catch (err) {
      toast.error(err.message || "Action failed");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleSaveCourse = async (formData) => {
    await updateInstructorCourseApi(courseId, buildCourseApiPayload(formData));
    toast.success("Course updated successfully!");
    await loadData();
  };

  return (
    <div className="flex min-w-0 flex-col space-y-4 p-3.5 sm:space-y-6 sm:p-6 lg:h-full lg:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Breadcrumbs
          items={[
            { label: "Home", to: "/admin" },
            { label: "Admin Courses", to: "/admin/admin-courses" },
            { label: course?.title || "Course Details" },
          ]}
          backTo="/admin/admin-courses"
          backLabel="Back to Admin Courses"
        />

        {course && (
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#f0440a] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#cf3607]"
          >
            <Edit3 className="h-3.5 w-3.5" />
            Edit Course
          </button>
        )}
      </div>

      {loading && !course ? (
        <div className="flex flex-col items-center justify-center py-16 text-sm text-slate-400">
          <RefreshCw className="mb-2 h-6 w-6 animate-spin text-[#f0440a]" />
          Loading course details...
        </div>
      ) : !course ? (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">
          Course record not found.
        </div>
      ) : (
        <div className="grid min-w-0 grid-cols-1 items-stretch gap-4 sm:gap-6 lg:min-h-0 lg:flex-1 lg:grid-cols-12">
          {/* Left: Course Details + Course Content + Outcomes */}
          <div className="min-w-0 lg:col-span-7 lg:h-full lg:overflow-y-auto lg:pr-1">
            <CourseDetailsSidebarCard
              course={course}
              onPreviewClick={() => setModalOpen(true)}
            />
          </div>

          {/* Right: Instructor Applications */}
          <div className="min-w-0 lg:col-span-5 lg:h-full lg:overflow-y-auto lg:pr-1">
            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#f0440a]">
                / Instructor Applications /
              </p>
              <h2 className="headfont mt-1 text-lg font-bold text-slate-900 sm:text-xl">
                Applicants ({applications.length})
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Click an applicant&apos;s name to view their profile, then
                assign or reject.
              </p>

              <div className="mt-4 space-y-3">
                {applications.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-10 text-center text-xs text-slate-500">
                    No instructors have applied for this course yet.
                  </div>
                ) : (
                  applications.map((app) => {
                    const inst = app.instructor || {};
                    const p = inst.profile || {};
                    const fullName =
                      `${p.firstName || ""} ${p.lastName || ""}`.trim() ||
                      inst.email ||
                      "Instructor";
                    const isBusy = actionLoadingId === app._id;

                    return (
                      <div
                        key={app._id}
                        className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => navigate(`/admin/users/${inst._id}`)}
                            className="cursor-pointer text-left group"
                          >
                            <p className="text-sm font-bold text-slate-900 group-hover:text-[#f0440a]">
                              {fullName}
                            </p>
                            <p className="text-[11px] text-slate-400">
                              {inst.email}
                              {p.subjectSpecialization
                                ? ` • ${p.subjectSpecialization}`
                                : ""}
                            </p>
                          </button>

                          <span
                            className={`inline-flex shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-bold capitalize ${
                              STATUS_BADGE[app.status] || STATUS_BADGE.pending
                            }`}
                          >
                            {app.status}
                          </span>
                        </div>

                        {app.message && (
                          <p className="mt-2 text-xs leading-relaxed text-slate-600">
                            {app.message}
                          </p>
                        )}

                        {app.status === "pending" && (
                          <div className="mt-3 flex items-center justify-end gap-2">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleAction(app._id, "approve")}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-500/25 disabled:opacity-50"
                            >
                              <Check className="h-3.5 w-3.5" />
                              Assign
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleAction(app._id, "reject")}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-red-500/15 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-500/25 disabled:opacity-50"
                            >
                              <X className="h-3.5 w-3.5" />
                              Reject
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </section>
          </div>
        </div>
      )}

      <CourseVideoModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        course={course}
        lessons={
          course?.videoUrl
            ? [
                {
                  id: "intro",
                  title: `${course.title} — Intro Preview`,
                  duration: course.duration || "Intro",
                  videoUrl: course.videoUrl,
                },
              ]
            : []
        }
      />

      <CreateCourseModal
        isOpen={editOpen}
        initialCourse={course}
        onClose={() => setEditOpen(false)}
        onSubmit={handleSaveCourse}
        onSaveDraft={handleSaveCourse}
      />
    </div>
  );
}
