import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { RefreshCw, Send, X } from "lucide-react";
import InstructorLayout from "../../components/Instructor/InstructorLayout";
import Breadcrumbs from "../../components/common/Breadcrumbs";
import CourseDetailsSidebarCard from "../../components/Admin/CourseDetailsSidebarCard";
import CourseVideoModal from "../../components/common/CourseVideoModal";
import { normalizeCourse } from "../../utils/courseNormalizer";

const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:9005/api";

export default function InstructorOpenCourseDetails() {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applyOpen, setApplyOpen] = useState(false);
  const [applyMessage, setApplyMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [myApplication, setMyApplication] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (!courseId) return undefined;
    let active = true;
    const token = localStorage.getItem("kiddo_key");
    const headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };

    Promise.all([
      fetch(`${API_URL}/courses/${courseId}`, { headers }).then((r) => r.json()),
      fetch(`${API_URL}/courses/open-for-instructors`, { headers }).then((r) =>
        r.json()
      ),
    ])
      .then(([courseJson, openJson]) => {
        if (!active) return;
        if (courseJson?.success && courseJson.data) {
          setCourse(normalizeCourse(courseJson.data));
        }
        const match = (openJson?.data || []).find(
          (c) => String(c._id || c.id) === String(courseId)
        );
        if (match?.myApplication) {
          setMyApplication(match.myApplication);
        }
      })
      .catch((err) => {
        if (active) toast.error(err.message || "Failed to load course details");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [courseId]);

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const token = localStorage.getItem("kiddo_key");
      const res = await fetch(
        `${API_URL}/courses/${courseId}/apply-instructor`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ message: applyMessage.trim() }),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to apply");
      setMyApplication({ status: "pending", message: applyMessage.trim() });
      toast.success("Application submitted!");
      setApplyOpen(false);
      setApplyMessage("");
    } catch (err) {
      toast.error(err.message || "Failed to submit application");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <InstructorLayout>
      <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <Breadcrumbs
            items={[
              { label: "Home", to: "/instructor" },
              { label: "Open Courses", to: "/instructor/open-courses" },
              { label: course?.title || "Course Details" },
            ]}
            backTo="/instructor/open-courses"
            backLabel="Back to Open Courses"
          />

          {course &&
            (myApplication?.status ? (
              <span
                className={`inline-flex items-center rounded-xl px-3.5 py-2 text-xs font-bold capitalize ${
                  myApplication.status === "approved"
                    ? "bg-emerald-50 text-emerald-700"
                    : myApplication.status === "rejected"
                      ? "bg-red-50 text-red-700"
                      : "bg-amber-50 text-amber-800"
                }`}
              >
                {myApplication.status === "pending"
                  ? "Applied • Pending Review"
                  : myApplication.status}
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setApplyOpen(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#f0440a] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#cf3607]"
              >
                <Send className="h-3.5 w-3.5" />
                Apply as Instructor
              </button>
            ))}
        </div>

        <div className="flex-1 overflow-y-auto pr-1">
          {loading ? (
            <div className="flex items-center justify-center py-16 text-sm text-slate-400">
              <RefreshCw className="mr-2 h-5 w-5 animate-spin text-[#f0440a]" />
              Loading course details...
            </div>
          ) : !course ? (
            <div className="py-16 text-center text-sm text-slate-500">
              Course not found.
            </div>
          ) : (
            <CourseDetailsSidebarCard
              course={course}
              onPreviewClick={() => setModalOpen(true)}
              enableAdminInstructorLink={false}
            />
          )}
        </div>
      </div>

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

      {applyOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleApplySubmit}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="headfont text-base font-bold text-slate-900">
                  Apply as Instructor
                </h2>
                <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                  {course?.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setApplyOpen(false)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4">
              <label className="block text-xs font-semibold text-slate-700">
                Why are you a great fit? (Optional)
              </label>
              <textarea
                rows={4}
                value={applyMessage}
                onChange={(e) => setApplyMessage(e.target.value)}
                placeholder="Share your teaching experience or subject expertise..."
                className="mt-1.5 w-full resize-none rounded-xl border border-slate-200 bg-slate-50/60 p-3 text-xs text-slate-800 outline-none focus:border-[#f0440a] focus:bg-white sm:text-sm"
              />
            </div>

            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setApplyOpen(false)}
                className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#f0440a] px-4 py-2 text-xs font-bold text-white hover:bg-[#cf3607] disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                {submitting ? "Submitting..." : "Submit Application"}
              </button>
            </div>
          </form>
        </div>
      )}
    </InstructorLayout>
  );
}
