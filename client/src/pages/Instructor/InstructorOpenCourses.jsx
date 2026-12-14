import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { BookOpen, RefreshCw, Search, Send, X } from "lucide-react";
import InstructorLayout from "../../components/Instructor/InstructorLayout";
import { normalizeCourse } from "../../utils/courseNormalizer";

const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:9005/api";

export default function InstructorOpenCourses() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [applyTarget, setApplyTarget] = useState(null);
  const [applyMessage, setApplyMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadOpenCourses = async () => {
    const token = localStorage.getItem("kiddo_key");
    const res = await fetch(`${API_URL}/courses/open-for-instructors`, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to load open courses");
    return (data.data || []).map((doc) => ({
      ...normalizeCourse(doc),
      sectionsCount: Array.isArray(doc.lessons) ? doc.lessons.length : 0,
      myApplication: doc.myApplication || null,
    }));
  };

  useEffect(() => {
    let active = true;
    loadOpenCourses()
      .then((list) => {
        if (active) setCourses(list);
      })
      .catch((err) => {
        if (active) toast.error(err.message || "Failed to load open courses");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    if (!applyTarget) return;
    setSubmitting(true);
    try {
      const token = localStorage.getItem("kiddo_key");
      const res = await fetch(
        `${API_URL}/courses/${applyTarget.id}/apply-instructor`,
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

      setCourses((prev) =>
        prev.map((c) =>
          c.id === applyTarget.id
            ? { ...c, myApplication: { status: "pending", message: applyMessage.trim() } }
            : c
        )
      );
      toast.success("Application submitted!");
      setApplyTarget(null);
      setApplyMessage("");
    } catch (err) {
      toast.error(err.message || "Failed to submit application");
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = courses.filter((c) =>
    c.title.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  return (
    <InstructorLayout searchQuery={searchQuery} onSearchChange={setSearchQuery}>
      <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <h1 className="headfont text-lg font-bold text-slate-900">
              Open Courses
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Apply to teach courses created by Admin. Once assigned, they will
              appear in your My Courses tab.
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search open courses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-sm text-slate-800 outline-none focus:border-[#f0440a] focus:bg-white"
            />
          </div>
        </div>

        <div className="flex-1 overflow-auto p-5 sm:p-6">
          {loading ? (
            <div className="flex items-center justify-center py-16 text-sm text-slate-400">
              <RefreshCw className="mr-2 h-5 w-5 animate-spin text-[#f0440a]" />
              Loading open courses...
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center text-sm text-slate-500">
              No open courses available right now.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filtered.map((course) => {
                const appStatus = course.myApplication?.status;
                return (
                  <article
                    key={course.id}
                    onClick={() =>
                      navigate(`/instructor/open-courses/${course.id}`)
                    }
                    className="flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/60 p-4 transition hover:border-[#f0440a]/40"
                  >
                    <div>
                      <div className="relative aspect-[16/9] overflow-hidden rounded-xl bg-white">
                        <img
                          src={course.image}
                          alt={course.title}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-slate-900">
                          {course.grade}
                        </span>
                      </div>

                      <h3 className="mt-3 line-clamp-1 text-base font-bold text-slate-900">
                        {course.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                        {course.description}
                      </p>

                      <div className="mt-3 flex items-center gap-3 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <BookOpen className="h-3.5 w-3.5 text-[#f0440a]" />
                          {course.sectionsCount} sections
                        </span>
                        <span>•</span>
                        <span>{course.eduCategory || "General"}</span>
                        <span>•</span>
                        <span className="font-bold text-slate-900">
                          {course.price}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-200/80">
                      {appStatus ? (
                        <span
                          className={`inline-flex w-full items-center justify-center rounded-xl py-2 text-xs font-bold capitalize ${
                            appStatus === "approved"
                              ? "bg-emerald-50 text-emerald-700"
                              : appStatus === "rejected"
                                ? "bg-red-50 text-red-700"
                                : "bg-amber-50 text-amber-800"
                          }`}
                        >
                          {appStatus === "pending"
                            ? "Applied • Pending Review"
                            : appStatus}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setApplyTarget(course);
                          }}
                          className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#f0440a] py-2 text-xs font-bold text-white transition hover:bg-[#cf3607]"
                        >
                          <Send className="h-3.5 w-3.5" />
                          Apply as Instructor
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {applyTarget && (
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
                  {applyTarget.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setApplyTarget(null)}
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
                onClick={() => setApplyTarget(null)}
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
