import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { BookOpen, Star, X } from "lucide-react";
import UserLayout from "../../components/User/UserLayout";
import CourseCard from "../../components/User/CourseCard";
import { useAuth } from "../../context/AuthContext";
import scienceImg from "../../assets/courses/science-explorers.jpg";
import algebraImg from "../../assets/courses/board-exam-mastery.jpg";
import seniorImg from "../../assets/courses/senior-physics-calculus.jpg";
import suryaAvatar from "../../assets/instructors/surya-chandran.jpg";
import arjunAvatar from "../../assets/instructors/arjun-mehta.jpg";
import ananyaAvatar from "../../assets/instructors/ananya-iyer.jpg";

const SAVED_STORAGE_KEY = "kiddo_saved_courses";

const COURSES = [
  {
    id: "science-explorers",
    gradeLabel: "Std 6 - 8",
    image: scienceImg,
    rating: 4.7,
    reviewCount: 8910,
    title: "Science Explorers: Physics & Living World",
    description:
      "Clear concept breakdowns, animated experiments, and chapter-end quizzes...",
    fee: 699,
    instructor: {
      name: "Surya Chandran",
      designation: "Senior Science Educator",
      avatar: suryaAvatar,
    },
  },
  {
    id: "board-exam-mastery",
    gradeLabel: "Std 9 - 10",
    image: algebraImg,
    rating: 4.9,
    reviewCount: 15724,
    title: "Board Exam Mastery: Algebra & Trigonometry",
    description:
      "Step-by-step problem solving, timed mock tests, and live doubt sessions for high-...",
    fee: 899,
    instructor: {
      name: "Arjun Mehta",
      designation: "Mathematics Lead Mentor",
      avatar: arjunAvatar,
    },
  },
  {
    id: "senior-physics-calculus",
    gradeLabel: "Std 11 - 12",
    image: seniorImg,
    rating: 4.8,
    reviewCount: 6340,
    title: "Senior Secondary Physics & Calculus",
    description:
      "Deep conceptual clarity with visual derivations, solved numericals, and...",
    fee: 1199,
    instructor: {
      name: "Ananya Iyer",
      designation: "Physics & Calculus Faculty",
      avatar: ananyaAvatar,
    },
  },
];

const readSavedIds = () => {
  try {
    const raw = localStorage.getItem(SAVED_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const UserCourses = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const [savedIds, setSavedIds] = useState(readSavedIds);
  const [selectedCourse, setSelectedCourse] = useState(null);

  const showSavedOnly = searchParams.get("saved") === "true";
  const firstName = user?.profile?.firstName || "Learner";

  const handleToggleSave = (course) => {
    setSavedIds((prev) => {
      const exists = prev.includes(course.id);
      const next = exists
        ? prev.filter((id) => id !== course.id)
        : [...prev, course.id];
      try {
        localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      toast.success(
        exists
          ? `Removed "${course.title}" from saved courses`
          : `Saved "${course.title}"`
      );
      return next;
    });
  };

  const filteredCourses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return COURSES.filter((course) => {
      if (showSavedOnly && !savedIds.includes(course.id)) {
        return false;
      }
      if (!query) return true;
      return (
        course.title.toLowerCase().includes(query) ||
        course.description.toLowerCase().includes(query) ||
        course.gradeLabel.toLowerCase().includes(query) ||
        course.instructor?.name.toLowerCase().includes(query) ||
        course.instructor?.designation.toLowerCase().includes(query)
      );
    });
  }, [searchQuery, showSavedOnly, savedIds]);

  return (
    <UserLayout searchQuery={searchQuery} onSearchChange={setSearchQuery}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h1 className="headfont text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {showSavedOnly ? "Saved Courses" : `Good Morning, ${firstName}! 👋`}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              {showSavedOnly
                ? "Your bookmarked courses ready to explore anytime."
                : "Explore courses designed to help you learn faster and master every topic."}
            </p>
          </div>

          {showSavedOnly && (
            <button
              type="button"
              onClick={() => setSearchParams({})}
              className="self-start rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
            >
              Show All Courses
            </button>
          )}
        </div>

        {/* Courses Grid */}
        {filteredCourses.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-slate-100 bg-white px-6 py-16 text-center">
            <BookOpen className="h-10 w-10 text-slate-300" />
            <h2 className="mt-3 text-base font-bold text-slate-900">
              No courses found
            </h2>
            <p className="mt-1 max-w-sm text-xs text-slate-500">
              {showSavedOnly
                ? "Click the save icon on any course card to bookmark it here."
                : "Try searching with a different keyword, grade level, or instructor."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCourses.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                isSaved={savedIds.includes(course.id)}
                onToggleSave={handleToggleSave}
                onExplore={setSelectedCourse}
              />
            ))}
          </div>
        )}
      </div>

      {/* Course Preview / Join Modal */}
      {selectedCourse && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="course-modal-title"
        >
          <div className="w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className="relative">
              <img
                src={selectedCourse.image}
                alt={selectedCourse.title}
                className="h-52 w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setSelectedCourse(null)}
                aria-label="Close course preview"
                className="absolute right-3 top-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/95 text-slate-700 shadow-sm hover:bg-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-[#22252A] px-3 py-1 text-xs font-semibold text-white">
                  {selectedCourse.gradeLabel}
                </span>
                <span className="flex items-center gap-1 text-xs font-bold text-slate-800">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {selectedCourse.rating.toFixed(1)} (
                  {selectedCourse.reviewCount.toLocaleString("en-IN")})
                </span>
              </div>

              <h2
                id="course-modal-title"
                className="headfont text-xl font-bold text-slate-900"
              >
                {selectedCourse.title}
              </h2>
              <p className="text-sm leading-relaxed text-slate-600">
                {selectedCourse.description}
              </p>

              {selectedCourse.instructor && (
                <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3">
                  <img
                    src={selectedCourse.instructor.avatar}
                    alt={selectedCourse.instructor.name}
                    className="h-10 w-10 rounded-full border border-slate-200 object-cover"
                  />
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {selectedCourse.instructor.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {selectedCourse.instructor.designation}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Course Fee
                  </p>
                  <p className="text-xl font-extrabold text-slate-900">
                    ₹{selectedCourse.fee.toLocaleString("en-IN")}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    toast.success(`Enrolled in "${selectedCourse.title}"!`);
                    setSelectedCourse(null);
                  }}
                  className="cursor-pointer rounded-full bg-[#f0440a] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-[#f0440a]/25 transition hover:bg-[#cf3607]"
                >
                  Join Now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </UserLayout>
  );
};

export default UserCourses;
