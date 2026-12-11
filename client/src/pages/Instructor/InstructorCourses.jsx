import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import {
  AlertCircle,
  BookOpen,
  ChevronDown,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import InstructorLayout from "../../components/Instructor/InstructorLayout";
import CreateCourseModal from "../../components/Instructor/CreateCourseModal";
import CourseCard from "../../components/User/CourseCard";
import { useAuth } from "../../context/AuthContext";
import {
  buildCourseApiPayload,
  createInstructorCourseApi,
  fetchMyInstructorCourses,
} from "../../services/instructorApiService";
import { getApprovalStatus } from "../../services/instructorCourseService";

const DEFAULT_INSTRUCTOR_FILTERS = {
  eduLevel: "all",
  board: "all",
  specialization: "all",
  skillLevel: "all",
  status: "all",
};

const BASE_EDU_LEVEL_OPTIONS = [
  "Pre-KG",
  "1st Standard",
  "2nd Standard",
  "3rd Standard",
  "4th Standard",
  "5th Standard",
  "6th Standard",
  "7th Standard",
  "8th Standard",
  "9th Standard",
  "10th Standard",
  "11th Standard",
  "12th Standard",
  "UG",
  "PG",
  "PhD",
];

const BASE_BOARD_OPTIONS = [
  "State Board",
  "CBSE",
  "ICSE",
  "Competitive",
  "General",
];

const BASE_SPECIALIZATION_OPTIONS = [
  "Mathematics",
  "Science",
  "English",
  "Coding & Logic",
  "Physics",
  "Chemistry",
  "Biology",
  "Computer Science",
  "General",
];

const BASE_SKILL_LEVEL_OPTIONS = [
  "All Levels",
  "Beginner",
  "Intermediate",
  "Advanced",
];

const COURSE_STATUS_OPTIONS = [
  { value: "all", label: "All Status" },
  { value: "approved", label: "Approved" },
  { value: "pending", label: "Pending" },
  { value: "rejected", label: "Rejected" },
];

const buildUniqueFilterOptions = (baseList, dynamicValues, allLabel) => {
  const seen = new Set();
  const options = [{ value: "all", label: allLabel }];
  [...baseList, ...dynamicValues].forEach((val) => {
    const clean = String(val || "").trim();
    if (!clean) return;
    const key = clean.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    options.push({ value: clean, label: clean });
  });
  return options;
};

function FilterDropdown({ label, value, options, onChange, isActive }) {
  return (
    <div className="relative shrink-0">
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`h-9 cursor-pointer appearance-none rounded-xl border pl-3 pr-8 text-xs font-semibold outline-none transition ${
          isActive
            ? "border-[#f0440a]/45 bg-[#fff6f2] text-[#f0440a]"
            : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-[#f0440a]/40 hover:bg-white"
        } focus:border-[#f0440a] focus:ring-2 focus:ring-[#f0440a]/15`}
      >
        {options.map((opt) => (
          <option
            key={opt.value}
            value={opt.value}
            className="bg-white text-slate-800"
          >
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown
        className={`pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 ${
          isActive ? "text-[#f0440a]" : "text-slate-400"
        }`}
        aria-hidden="true"
      />
    </div>
  );
}

export const InstructorCourses = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const [filters, setFilters] = useState(DEFAULT_INSTRUCTOR_FILTERS);
  const [allCourses, setAllCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const loadCourses = async () => {
    setLoading(true);
    setLoadError("");
    try {
      const list = await fetchMyInstructorCourses(user);
      setAllCourses(list);
    } catch (err) {
      const msg = err?.message || "Failed to load your courses.";
      setLoadError(msg);
      setAllCourses([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetchMyInstructorCourses(user)
      .then((list) => {
        if (!active) return;
        setAllCourses(list);
        setLoadError("");
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err?.message || "Failed to load your courses.");
        setAllCourses([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const handleCreateCourseSubmit = async (modalData) => {
    const payload = buildCourseApiPayload(modalData, "draft");
    const created = await createInstructorCourseApi(payload, user);
    setAllCourses((prev) => (created ? [created, ...prev] : prev));
    toast.success(
      `"${created?.title || modalData.heading}" created and submitted for admin approval.`
    );
  };

  const handleSaveCourseDraft = async (modalData) => {
    const payload = buildCourseApiPayload(modalData, "draft");
    const created = await createInstructorCourseApi(payload, user);
    setAllCourses((prev) => (created ? [created, ...prev] : prev));
    toast.info(`Saved "${created?.title || modalData.heading}" as draft.`);
  };

  const eduLevelOptions = useMemo(
    () =>
      buildUniqueFilterOptions(
        BASE_EDU_LEVEL_OPTIONS,
        allCourses.map((c) => c.eduLevel || c.gradeLabel || c.level),
        "All Education Levels"
      ),
    [allCourses]
  );

  const boardOptions = useMemo(
    () =>
      buildUniqueFilterOptions(
        BASE_BOARD_OPTIONS,
        allCourses.map((c) => c.board || c.eduCategory),
        "All Boards"
      ),
    [allCourses]
  );

  const specializationOptions = useMemo(
    () =>
      buildUniqueFilterOptions(
        BASE_SPECIALIZATION_OPTIONS,
        allCourses.map((c) => c.specialization || c.category),
        "All Specializations"
      ),
    [allCourses]
  );

  const skillLevelOptions = useMemo(
    () =>
      buildUniqueFilterOptions(
        BASE_SKILL_LEVEL_OPTIONS,
        allCourses.map((c) => c.skillLevel),
        "All Skill Levels"
      ),
    [allCourses]
  );

  const hasActiveFilters =
    filters.eduLevel !== "all" ||
    filters.board !== "all" ||
    filters.specialization !== "all" ||
    filters.skillLevel !== "all" ||
    filters.status !== "all" ||
    searchQuery.trim().length > 0;

  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const resetAllFilters = () => {
    setSearchQuery("");
    setFilters(DEFAULT_INSTRUCTOR_FILTERS);
  };

  const filteredCourses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return allCourses.filter((course) => {
      if (query) {
        const matchesQuery = [
          course.title,
          course.description,
          course.eduLevel,
          course.gradeLabel,
          course.board,
          course.eduCategory,
          course.specialization,
          course.category,
          course.skillLevel,
          course.instructor?.name,
        ]
          .filter(Boolean)
          .some((val) => String(val).toLowerCase().includes(query));
        if (!matchesQuery) return false;
      }

      if (filters.eduLevel !== "all") {
        const courseEduLevel = String(
          course.eduLevel || course.gradeLabel || course.level || ""
        ).toLowerCase();
        if (courseEduLevel !== filters.eduLevel.toLowerCase()) return false;
      }

      if (filters.board !== "all") {
        const courseBoard = String(
          course.board || course.eduCategory || ""
        ).toLowerCase();
        if (courseBoard !== filters.board.toLowerCase()) return false;
      }

      if (filters.specialization !== "all") {
        const courseSpec = String(
          course.specialization || course.category || ""
        ).toLowerCase();
        const targetSpec = filters.specialization.toLowerCase();
        const isMathMatch =
          (targetSpec === "mathematics" || targetSpec === "maths") &&
          (courseSpec === "mathematics" || courseSpec === "maths");
        if (!isMathMatch && courseSpec !== targetSpec) return false;
      }

      if (filters.skillLevel !== "all") {
        const courseSkill = String(course.skillLevel || "").toLowerCase();
        if (courseSkill !== filters.skillLevel.toLowerCase()) return false;
      }

      if (filters.status !== "all") {
        if (getApprovalStatus(course) !== filters.status) return false;
      }

      return true;
    });
  }, [allCourses, searchQuery, filters]);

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
          {/* Fixed Header + Search & Filters Toolbar */}
          <div className="shrink-0 flex flex-col gap-2.5 border-b border-slate-200 px-4 py-3.5 sm:px-5 sm:py-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h1 className="headfont text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  My Courses
                </h1>
                <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                  All courses from your studio fetched live from your instructor catalog.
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

            {/* Row 2: Search (left) & Dropdown Filters (right) */}
            <div className="flex w-full flex-col justify-between gap-2.5 xl:flex-row xl:items-center">
              <div className="relative min-w-0 flex-1 xl:max-w-sm">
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
                  className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-9 pr-3 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-[#f0440a] focus:bg-white"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="hidden items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 sm:inline-flex">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[#f0440a]" />
                  Filters
                </span>

                <FilterDropdown
                  label="Filter by Education Level"
                  value={filters.eduLevel}
                  options={eduLevelOptions}
                  onChange={(val) => updateFilter("eduLevel", val)}
                  isActive={filters.eduLevel !== "all"}
                />

                <FilterDropdown
                  label="Filter by Board"
                  value={filters.board}
                  options={boardOptions}
                  onChange={(val) => updateFilter("board", val)}
                  isActive={filters.board !== "all"}
                />

                <FilterDropdown
                  label="Filter by Specialization or Subject"
                  value={filters.specialization}
                  options={specializationOptions}
                  onChange={(val) => updateFilter("specialization", val)}
                  isActive={filters.specialization !== "all"}
                />

                <FilterDropdown
                  label="Filter by Skill Level"
                  value={filters.skillLevel}
                  options={skillLevelOptions}
                  onChange={(val) => updateFilter("skillLevel", val)}
                  isActive={filters.skillLevel !== "all"}
                />

                <FilterDropdown
                  label="Filter by Course Status"
                  value={filters.status}
                  options={COURSE_STATUS_OPTIONS}
                  onChange={(val) => updateFilter("status", val)}
                  isActive={filters.status !== "all"}
                />

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-600 transition hover:border-[#f0440a]/40 hover:text-[#f0440a]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Scrollable Cards Area */}
          <div className="flex-1 overflow-y-auto px-4 pt-2.5 pb-4 sm:px-5 sm:pt-3 sm:pb-5">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 text-sm text-slate-400">
                <RefreshCw className="mb-2.5 h-6 w-6 animate-spin text-[#f0440a]" />
                Loading your courses...
              </div>
            ) : loadError ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50/60 px-6 py-16 text-center">
                <AlertCircle className="h-10 w-10 text-red-500" />
                <h2 className="mt-3 text-base font-bold text-slate-900">
                  Could not load courses
                </h2>
                <p className="mt-1 max-w-md text-xs text-red-700">{loadError}</p>
                <button
                  type="button"
                  onClick={loadCourses}
                  className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#f0440a] px-5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#cf3607]"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Retry
                </button>
              </div>
            ) : filteredCourses.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl bg-[var(--course-card-bg,#f4f4f4)] px-6 py-16 text-center">
                <BookOpen className="h-10 w-10 text-slate-300" />
                <h2 className="mt-3 text-base font-bold text-slate-900">
                  No courses found
                </h2>
                <p className="mt-1 max-w-sm text-xs text-slate-500">
                  {allCourses.length === 0
                    ? "Create your first course to get started."
                    : "Try adjusting your search or filter selections."}
                </p>
                {allCourses.length > 0 && hasActiveFilters ? (
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white px-5 py-2 text-xs font-bold text-slate-700 shadow-xs transition hover:border-[#f0440a]/40 hover:text-[#f0440a]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset Filters
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsCreateModalOpen(true)}
                    className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#f0440a] px-5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#cf3607]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Create Course
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:gap-5">
                {filteredCourses.map((course) => (
                  <CourseCard
                    key={course.id}
                    course={course}
                    showApprovalStatus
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
