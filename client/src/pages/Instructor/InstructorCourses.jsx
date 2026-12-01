import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { BookOpen, Clock, Plus, Search } from "lucide-react";
import InstructorLayout from "../../components/Instructor/InstructorLayout";
import CreateCourseModal from "../../components/Instructor/CreateCourseModal";
import CourseCard from "../../components/User/CourseCard";
import { useAuth } from "../../context/AuthContext";
import {
  createCourseFromModal,
  getApprovalStatus,
  getInstructorCourses,
  isCourseApproved,
} from "../../services/instructorCourseService";

const FILTER_TABS = [
  { id: "all", label: "All" },
  { id: "Mathematics", label: "Maths" },
  { id: "Science", label: "Science" },
  { id: "English", label: "English" },
  { id: "Coding & Logic", label: "Coding & Logic" },
];

export const InstructorCourses = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [allCourses, setAllCourses] = useState(() =>
    getInstructorCourses(user)
  );
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const uploadedCourses = useMemo(
    () => allCourses.filter((course) => isCourseApproved(course)),
    [allCourses]
  );

  const pendingApprovalCount = useMemo(
    () =>
      allCourses.filter((course) => getApprovalStatus(course) === "pending")
        .length,
    [allCourses]
  );

  const handleCreateCourseSubmit = async (modalData) => {
    const { course, courses: next } = await createCourseFromModal(modalData, {
      status: "pending",
      user,
    });
    setAllCourses(next);
    toast.success(
      `"${course.title}" sent to Admin for approval! Upload lesson videos once approved.`
    );
  };

  const handleSaveCourseDraft = async (modalData) => {
    const { course, courses: next } = await createCourseFromModal(modalData, {
      status: "draft",
      user,
    });
    setAllCourses(next);
    toast.info(`Saved "${course.title}" as draft in Manage Courses.`);
  };

  const searchFilteredPool = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return uploadedCourses.filter((course) => {
      if (!query) return true;
      return (
        course.title.toLowerCase().includes(query) ||
        course.description.toLowerCase().includes(query) ||
        course.gradeLabel.toLowerCase().includes(query) ||
        course.category?.toLowerCase().includes(query) ||
        course.instructor?.name.toLowerCase().includes(query)
      );
    });
  }, [uploadedCourses, searchQuery]);

  const categoryCounts = useMemo(() => {
    const counts = { all: searchFilteredPool.length };
    FILTER_TABS.forEach((tab) => {
      if (tab.id !== "all") {
        counts[tab.id] = searchFilteredPool.filter(
          (course) => course.category === tab.id
        ).length;
      }
    });
    return counts;
  }, [searchFilteredPool]);

  const filteredCourses = useMemo(() => {
    if (categoryFilter === "all") return searchFilteredPool;
    return searchFilteredPool.filter(
      (course) => course.category === categoryFilter
    );
  }, [searchFilteredPool, categoryFilter]);

  const handleOpenCourseDetails = (course) => {
    navigate(`/instructor/courses/${course.id}`, {
      state: { course },
    });
  };

  return (
    <InstructorLayout
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      <div className="flex h-full flex-col">
        <div className="flex flex-1 flex-col overflow-hidden bg-white">
          {/* Fixed Header + Search & Filters Toolbar (same structure as UserCourses) */}
          <div className="shrink-0 flex flex-col gap-2.5 border-b border-slate-200 px-4 py-3.5 sm:px-5 sm:py-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h1 className="headfont text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  My Courses
                </h1>
                <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                  Published courses from your studio listed exactly as learners see them.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsCreateModalOpen(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#f0440a] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#cf3607]"
              >
                <Plus className="h-3.5 w-3.5" />
                Create Course
              </button>
            </div>

            {pendingApprovalCount > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2 text-xs text-amber-800">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Clock className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                  {pendingApprovalCount}{" "}
                  {pendingApprovalCount === 1
                    ? "course is awaiting Admin approval"
                    : "courses are awaiting Admin approval"}{" "}
                  before lesson videos can be uploaded.
                </span>
                <Link
                  to="/instructor/manage"
                  className="font-bold text-[#f0440a] hover:underline"
                >
                  View Approval Status →
                </Link>
              </div>
            )}

            {/* Row 2: Search (left) & Category Filter Tabs (right) */}
            <div className="flex w-full flex-col justify-between gap-2.5 md:flex-row md:items-center">
              <div className="relative min-w-0 flex-1 md:max-w-sm">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  placeholder="Search courses, standard, or topic..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Filter uploaded courses"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-1.5 pl-9 pr-3 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-[#f0440a] focus:bg-white"
                />
              </div>

              <div className="flex max-w-full items-center overflow-x-auto rounded-lg bg-slate-100 p-1">
                {FILTER_TABS.map((tab) => {
                  const isActive = categoryFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setCategoryFilter(tab.id)}
                      className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold transition-all sm:px-3 ${
                        isActive
                          ? "bg-white text-slate-900 shadow-sm"
                          : "text-slate-500 hover:text-slate-900"
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`inline-flex h-4 min-w-4 items-center justify-center rounded px-1 text-[10px] font-bold ${
                          isActive
                            ? "bg-indigo-50 text-[#f0440a]"
                            : "bg-slate-200/80 text-slate-600"
                        }`}
                      >
                        {categoryCounts[tab.id] ?? 0}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Scrollable Cards Area ONLY */}
          <div className="flex-1 overflow-y-auto px-4 pt-2.5 pb-4 sm:px-5 sm:pt-3 sm:pb-5">
            {filteredCourses.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl bg-[var(--course-card-bg,#f4f4f4)] px-6 py-16 text-center">
                <BookOpen className="h-10 w-10 text-slate-300" />
                <h2 className="mt-3 text-base font-bold text-slate-900">
                  No courses found
                </h2>
                <p className="mt-1 max-w-sm text-xs text-slate-500">
                  Try another search or upload a new course from the Course & Video Studio.
                </p>
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(true)}
                  className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#f0440a] px-5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#cf3607]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Create Course
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:gap-5">
                {filteredCourses.map((course) => (
                  <CourseCard
                    key={course.id}
                    course={course}
                    onExplore={handleOpenCourseDetails}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <CreateCourseModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreateCourseSubmit}
        onSaveDraft={handleSaveCourseDraft}
      />
    </InstructorLayout>
  );
};

export default InstructorCourses;
