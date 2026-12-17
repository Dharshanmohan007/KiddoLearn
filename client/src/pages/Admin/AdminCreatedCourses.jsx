import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { ArrowUpRight, Plus, RefreshCw, Search, Users } from "lucide-react";
import CreateCourseModal from "../../components/Instructor/CreateCourseModal";
import { createInstructorCourseApi } from "../../services/instructorApiService";
import { normalizeCourse } from "../../utils/courseNormalizer";

const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:9005/api";

export default function AdminCreatedCourses() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [createOpen, setCreateOpen] = useState(false);

  const loadCourses = async () => {
    const token = localStorage.getItem("kiddo_key");
    const res = await fetch(`${API_URL}/courses/admin-created`, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to load courses");
    return (data.data || []).map((doc) => ({
      ...normalizeCourse(doc),
      openForInstructor: Boolean(doc.openForInstructor),
      applicationsCount: Number(doc.applicationsCount) || 0,
      pendingApplicationsCount: Number(doc.pendingApplicationsCount) || 0,
    }));
  };

  useEffect(() => {
    let active = true;
    loadCourses()
      .then((list) => {
        if (active) setCourses(list);
      })
      .catch((err) => {
        if (active) toast.error(err.message || "Failed to load admin courses");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const list = await loadCourses();
      setCourses(list);
    } catch (err) {
      toast.error(err.message || "Failed to refresh");
    } finally {
      setRefreshing(false);
    }
  };

  const handleCreateCourse = async (formData) => {
    await createInstructorCourseApi(formData, "draft");
    toast.success("Course created and opened for instructor applications!");
    await handleRefresh();
  };

  const filtered = courses.filter((c) =>
    c.title.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  return (
    <div className="flex h-full flex-col bg-white">
      <div className="flex flex-col gap-4 border-b border-slate-200 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="headfont text-lg font-bold tracking-tight text-slate-900">
                Admin Courses
              </h2>
              <button
                type="button"
                onClick={handleRefresh}
                disabled={refreshing}
                title="Refresh list"
                className="inline-flex cursor-pointer items-center rounded-full border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
                />
              </button>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              Create courses and review instructor applications to assign a
              teacher.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#f0440a] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#cf3607]"
          >
            <Plus className="h-4 w-4" />
            Add Course
          </button>
        </div>

        <div className="relative max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by course name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-[#f0440a] focus:bg-white"
          />
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 text-sm text-slate-400">
            <RefreshCw className="mb-2 h-6 w-6 animate-spin text-[#f0440a]" />
            Loading admin courses...
          </div>
        ) : (
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="whitespace-nowrap border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3.5">Course</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Assigned Instructor</th>
                <th className="px-4 py-3.5">Applications</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-500">
                    No admin-created courses found. Click "+ Add Course" to
                    create one.
                  </td>
                </tr>
              ) : (
                filtered.map((course) => (
                  <tr
                    key={course.id}
                    onClick={() =>
                      navigate(`/admin/admin-courses/${course.id}`)
                    }
                    className="cursor-pointer transition-colors"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={course.image}
                          alt={course.title}
                          className="h-11 w-16 shrink-0 rounded-xl object-cover shadow-xs"
                        />
                        <div className="min-w-0">
                          <p className="line-clamp-1 font-semibold text-slate-900">
                            {course.title}
                          </p>
                          <p className="text-[11px] font-medium text-slate-400">
                            {course.grade}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4 font-semibold text-slate-700">
                      {course.eduCategory || course.specialization || "—"}
                    </td>

                    <td className="px-4 py-4">
                      {course.openForInstructor ? (
                        <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                          Open for Applications
                        </span>
                      ) : (
                        <div>
                          <p className="font-semibold text-slate-800">
                            {course.instructor}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {course.instructorEmail}
                          </p>
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-4">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                        <Users className="h-3.5 w-3.5 text-[#f0440a]" />
                        {/* {course.pendingApplicationsCount} pending /{" "} */}
                        {course.applicationsCount} Total Applications
                      </span>
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/admin/admin-courses/${course.id}`);
                        }}
                        title="Manage applications"
                        className="inline-flex cursor-pointer items-center justify-center rounded-2xl bg-indigo-50 p-2 text-[#f0440a] transition hover:bg-indigo-100"
                      >
                        <ArrowUpRight className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      <CreateCourseModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onSubmit={handleCreateCourse}
        onSaveDraft={handleCreateCourse}
      />
    </div>
  );
}
