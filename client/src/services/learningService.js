import {
  COURSES,
  ENROLLED_STORAGE_KEY,
  SAVED_STORAGE_KEY,
  getCourseById,
  getCourseLessons,
} from "../data/coursesData";

const ONBOARDING_CACHE_KEY = "kiddo_student_onboarding";
const WATCHED_STORAGE_KEY = "kiddo_watched_lessons";
const SEED_FLAG_KEY = "kiddo_learning_seeded_v1";

const readJson = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const writeJson = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
};

/**
 * Persists student onboarding answers locally so Suggested Courses works immediately
 * even if /auth/me omits nested onboarding fields.
 */
export const cacheStudentOnboarding = (user, payload) => {
  if (!payload) return;
  const existing = readJson(ONBOARDING_CACHE_KEY, {});
  const userKey = user?.id || user?._id || user?.email || "default";
  writeJson(ONBOARDING_CACHE_KEY, {
    ...existing,
    [userKey]: payload,
    latest: payload,
  });
};

export const getStudentOnboardingInfo = (user) => {
  const cachedMap = readJson(ONBOARDING_CACHE_KEY, {});
  const userKey = user?.id || user?._id || user?.email;
  const cached = (userKey && cachedMap[userKey]) || cachedMap.latest || {};

  const profile = user?.profile || {};
  const onboarding = user?.onboarding || {};
  const learningGoals =
    user?.learningGoals ||
    profile?.learningGoals ||
    onboarding?.learningGoals ||
    cached?.learningGoals ||
    {};

  const rawGrade =
    profile.grade ||
    profile.gradeLevel ||
    profile.class ||
    user?.grade ||
    user?.gradeLevel ||
    onboarding.grade ||
    cached.grade ||
    "";

  const favoriteSubjects = Array.isArray(learningGoals.favoriteSubjects)
    ? learningGoals.favoriteSubjects
    : Array.isArray(profile.favoriteSubjects)
    ? profile.favoriteSubjects
    : [];

  return {
    gradeLabel: String(rawGrade || "").trim(),
    gradeNumber: parseGradeNumber(rawGrade),
    favoriteSubjects,
  };
};

export const parseGradeNumber = (rawGrade) => {
  if (rawGrade === null || rawGrade === undefined) return null;
  const value = String(rawGrade).trim();
  if (!value) return null;

  const lower = value.toLowerCase();
  if (
    lower.includes("pre-kg") ||
    lower.includes("lkg") ||
    lower.includes("ukg") ||
    lower === "kg"
  ) {
    return 0;
  }

  const match = value.match(/\d+/);
  if (!match) return null;
  const num = Number(match[0]);
  return Number.isFinite(num) ? Math.max(0, Math.min(12, num)) : null;
};

const matchesSubjectPreference = (course, favoriteSubjects = []) => {
  if (!favoriteSubjects.length) return false;
  if (favoriteSubjects.some((s) => s.toLowerCase().includes("all"))) {
    return true;
  }
  const courseCategory = (course.category || "").toLowerCase();
  const courseTitle = (course.title || "").toLowerCase();

  return favoriteSubjects.some((subj) => {
    const token = subj.toLowerCase();
    if (token.includes("math")) {
      return courseCategory.includes("math") || courseTitle.includes("math");
    }
    if (token.includes("science")) {
      return courseCategory.includes("science") || courseTitle.includes("science");
    }
    if (token.includes("english")) {
      return courseCategory.includes("english") || courseTitle.includes("english");
    }
    if (token.includes("computer")) {
      return (
        courseCategory.includes("coding") ||
        courseTitle.includes("coder") ||
        courseTitle.includes("python")
      );
    }
    return courseCategory.includes(token) || courseTitle.includes(token);
  });
};

/**
 * Splits a list of courses into 4 Suggested Courses (row 1, matched to the student's
 * onboarding class & preferences) and the remaining Related Courses.
 */
export const partitionSuggestedAndRelated = (
  courses,
  onboardingInfo,
  suggestedCount = 4
) => {
  if (!Array.isArray(courses) || courses.length === 0) {
    return { suggested: [], related: [] };
  }

  const { gradeNumber, favoriteSubjects } = onboardingInfo || {};

  if (courses.length <= suggestedCount) {
    return { suggested: courses, related: [] };
  }

  const scored = courses.map((course, index) => {
    const minG = typeof course.minGrade === "number" ? course.minGrade : 1;
    const maxG = typeof course.maxGrade === "number" ? course.maxGrade : 12;

    let isExactGrade = false;
    let gradeDistance = 0;

    if (typeof gradeNumber === "number") {
      isExactGrade = gradeNumber >= minG && gradeNumber <= maxG;
      if (!isExactGrade) {
        gradeDistance = Math.min(
          Math.abs(gradeNumber - minG),
          Math.abs(gradeNumber - maxG)
        );
      }
    }

    const isSubjectMatch = matchesSubjectPreference(course, favoriteSubjects);

    return {
      course,
      index,
      isExactGrade,
      gradeDistance,
      isSubjectMatch,
    };
  });

  scored.sort((a, b) => {
    if (a.isExactGrade !== b.isExactGrade) return a.isExactGrade ? -1 : 1;
    if (a.gradeDistance !== b.gradeDistance) return a.gradeDistance - b.gradeDistance;
    if (a.isSubjectMatch !== b.isSubjectMatch) return a.isSubjectMatch ? -1 : 1;
    if (b.course.rating !== a.course.rating) return b.course.rating - a.course.rating;
    return a.index - b.index;
  });

  const suggested = scored.slice(0, suggestedCount).map((entry) => entry.course);
  const suggestedIds = new Set(suggested.map((c) => c.id));
  const related = courses.filter((course) => !suggestedIds.has(course.id));

  return { suggested, related };
};

/**
 * Ensures My Learning has realistic initial purchased/watched courses on first visit
 * while preserving all real enrollments and lesson progress thereafter.
 */
export const ensureLearningSeeded = () => {
  const alreadySeeded = localStorage.getItem(SEED_FLAG_KEY);
  if (alreadySeeded) return;

  const existingEnrolled = readJson(ENROLLED_STORAGE_KEY, []);
  const existingWatched = readJson(WATCHED_STORAGE_KEY, {});

  if (existingEnrolled.length === 0 && Object.keys(existingWatched).length === 0) {
    writeJson(ENROLLED_STORAGE_KEY, [
      "foundational-maths",
      "science-explorers",
      "board-exam-mastery",
    ]);
    writeJson(WATCHED_STORAGE_KEY, {
      "foundational-maths": ["fm-1", "fm-2", "fm-3", "fm-4"],
      "science-explorers": [
        "se-1",
        "se-2",
        "se-3",
        "se-4",
        "se-5",
        "se-6",
        "se-7",
      ],
      "board-exam-mastery": ["bem-1"],
    });
  }

  localStorage.setItem(SEED_FLAG_KEY, "1");
};

export const getSavedCourseIds = () => {
  const list = readJson(SAVED_STORAGE_KEY, []);
  return Array.isArray(list) ? list : [];
};

export const toggleSavedCourseId = (courseId) => {
  const current = getSavedCourseIds();
  const exists = current.includes(courseId);
  const next = exists
    ? current.filter((id) => id !== courseId)
    : [...current, courseId];
  writeJson(SAVED_STORAGE_KEY, next);
  return { next, isSaved: !exists };
};

export const getEnrolledCourseIds = () => {
  ensureLearningSeeded();
  const list = readJson(ENROLLED_STORAGE_KEY, []);
  return Array.isArray(list) ? list : [];
};

export const enrollInCourse = (courseId) => {
  const current = getEnrolledCourseIds();
  if (current.includes(courseId)) return current;
  const next = [...current, courseId];
  writeJson(ENROLLED_STORAGE_KEY, next);
  return next;
};

export const getWatchedMap = () => {
  ensureLearningSeeded();
  const map = readJson(WATCHED_STORAGE_KEY, {});
  return map && typeof map === "object" ? map : {};
};

export const getCourseWatchProgress = (courseOrId, watchedMapInput = null) => {
  const course =
    typeof courseOrId === "string" ? getCourseById(courseOrId) : courseOrId;
  if (!course) {
    return {
      watchedIds: [],
      watchedCount: 0,
      totalCount: 0,
      percentage: 0,
      isCompleted: false,
      isWatched: false,
    };
  }

  const watchedMap = watchedMapInput || getWatchedMap();
  const lessons = getCourseLessons(course);
  const validLessonIds = new Set(lessons.map((l) => l.id));
  const rawWatched = Array.isArray(watchedMap[course.id])
    ? watchedMap[course.id]
    : [];
  const watchedIds = rawWatched.filter((id) => validLessonIds.has(id));

  const totalCount = lessons.length;
  const watchedCount = watchedIds.length;
  const percentage =
    totalCount > 0 ? Math.round((watchedCount / totalCount) * 100) : 0;

  return {
    watchedIds,
    watchedCount,
    totalCount,
    percentage,
    isCompleted: totalCount > 0 && watchedCount >= totalCount,
    isWatched: watchedCount > 0,
  };
};

export const toggleLessonWatched = (courseId, lessonId, forceValue = null) => {
  const watchedMap = getWatchedMap();
  const currentList = Array.isArray(watchedMap[courseId])
    ? watchedMap[courseId]
    : [];
  const exists = currentList.includes(lessonId);
  const shouldWatch = forceValue !== null ? forceValue : !exists;

  const nextList = shouldWatch
    ? exists
      ? currentList
      : [...currentList, lessonId]
    : currentList.filter((id) => id !== lessonId);

  const nextMap = { ...watchedMap, [courseId]: nextList };
  writeJson(WATCHED_STORAGE_KEY, nextMap);
  return nextMap;
};

/**
 * Returns all courses the student has purchased (enrolled) OR watched at least 1 lesson in.
 */
export const getMyLearningCourses = () => {
  const enrolledIds = new Set(getEnrolledCourseIds());
  const watchedMap = getWatchedMap();

  return COURSES.filter((course) => {
    const watchedList = Array.isArray(watchedMap[course.id])
      ? watchedMap[course.id]
      : [];
    return enrolledIds.has(course.id) || watchedList.length > 0;
  }).map((course) => ({
    course,
    isPurchased: enrolledIds.has(course.id),
    progress: getCourseWatchProgress(course, watchedMap),
  }));
};
