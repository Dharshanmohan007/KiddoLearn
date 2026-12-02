import {
  COURSES,
  ENROLLED_STORAGE_KEY,
  SAVED_STORAGE_KEY,
  getCourseById,
  getCourseLessons,
} from "../data/coursesData";
import { normalizeCourseChapters } from "../utils/courseDetailsHelpers";
import { resolveSubjectKey } from "../utils/demoLessonEngine";

const ONBOARDING_CACHE_KEY = "kiddo_student_onboarding";
const WATCHED_STORAGE_KEY = "kiddo_watched_lessons";
const VIDEO_PROGRESS_STORAGE_KEY = "kiddo_video_progress_v1";
const CHAPTER_PURCHASE_STORAGE_KEY = "kiddo_purchased_chapters_v1";
const SEED_FLAG_KEY = "kiddo_learning_seeded_v2";
const PREV_SEED_FLAG_KEY = "kiddo_learning_seeded_v1";
const VIDEO_PROGRESS_SEED_KEY = "kiddo_video_progress_seeded_v2";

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
  const existingChapters = readJson(CHAPTER_PURCHASE_STORAGE_KEY, {});
  const hadV1Seed = Boolean(localStorage.getItem(PREV_SEED_FLAG_KEY));

  const isUntouchedV1Seed =
    hadV1Seed &&
    Array.isArray(existingEnrolled) &&
    existingEnrolled.length === 3 &&
    existingEnrolled.includes("science-explorers") &&
    Object.keys(existingChapters).length === 0;

  if (
    isUntouchedV1Seed ||
    (existingEnrolled.length === 0 && Object.keys(existingWatched).length === 0)
  ) {
    writeJson(ENROLLED_STORAGE_KEY, [
      "foundational-maths",
      "board-exam-mastery",
    ]);
    writeJson(CHAPTER_PURCHASE_STORAGE_KEY, {
      "science-explorers": ["ch-1", "ch-2"],
    });
    writeJson(WATCHED_STORAGE_KEY, {
      "foundational-maths": ["fm-1", "fm-2", "fm-3", "fm-4", "fm-5", "fm-6"],
      "science-explorers": ["se-1", "se-2", "se-3", "se-4"],
      "board-exam-mastery": ["bem-1", "bem-2", "bem-3"],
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

export const getPurchasedChaptersMap = () => {
  const map = readJson(CHAPTER_PURCHASE_STORAGE_KEY, {});
  return map && typeof map === "object" ? map : {};
};

export const getPurchasedChapterIds = (courseId) => {
  if (!courseId) return [];
  const map = getPurchasedChaptersMap();
  const list = map[courseId];
  return Array.isArray(list) ? list : [];
};

export const purchaseCourseChapter = (courseId, chapterId) => {
  if (!courseId || !chapterId) return [];
  const map = getPurchasedChaptersMap();
  const currentList = Array.isArray(map[courseId]) ? map[courseId] : [];
  if (currentList.includes(chapterId)) return currentList;
  const nextList = [...currentList, chapterId];
  writeJson(CHAPTER_PURCHASE_STORAGE_KEY, {
    ...map,
    [courseId]: nextList,
  });
  return nextList;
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

const formatUnlockedChapterLabel = (chapters = [], unlockedIds = []) => {
  const unlockedSet = new Set(unlockedIds);
  const unlocked = chapters.filter((ch) => unlockedSet.has(ch.id));
  if (unlocked.length === 0) return "Free Preview";
  if (unlocked.length === chapters.length && chapters.length > 0) {
    return "Full Course";
  }
  if (unlocked.length === 1) {
    return `Chapter ${unlocked[0].number}`;
  }
  const firstNum = unlocked[0].number;
  const lastNum = unlocked[unlocked.length - 1].number;
  const isContiguous = unlocked.every(
    (ch, idx) => Number(ch.number) === Number(firstNum) + idx
  );
  return isContiguous
    ? `Chapter ${firstNum}–${lastNum}`
    : `${unlocked.length} Chapters`;
};

/**
 * Returns all courses the student has purchased (enrolled or chapter-wise) OR watched at least 1 lesson in.
 */
export const getMyLearningCourses = () => {
  const enrolledIds = new Set(getEnrolledCourseIds());
  const purchasedChaptersMap = getPurchasedChaptersMap();
  const watchedMap = getWatchedMap();

  return COURSES.filter((course) => {
    const watchedList = Array.isArray(watchedMap[course.id])
      ? watchedMap[course.id]
      : [];
    const unlockedChapters = Array.isArray(purchasedChaptersMap[course.id])
      ? purchasedChaptersMap[course.id]
      : [];
    return (
      enrolledIds.has(course.id) ||
      unlockedChapters.length > 0 ||
      watchedList.length > 0
    );
  }).map((course) => {
    const isFullCourse = enrolledIds.has(course.id);
    const unlockedChapterIds = Array.isArray(purchasedChaptersMap[course.id])
      ? purchasedChaptersMap[course.id]
      : [];
    const chapters = normalizeCourseChapters(course);
    const unlockedSet = new Set(unlockedChapterIds);
    const chapterPaidTotal = chapters
      .filter((ch) => unlockedSet.has(ch.id))
      .reduce((sum, ch) => sum + (Number(ch.price) || 199), 0);

    const amountPaid = isFullCourse
      ? Number(course.fee) || 499
      : chapterPaidTotal;

    const accessLabel = isFullCourse
      ? "Full Course"
      : formatUnlockedChapterLabel(chapters, unlockedChapterIds);

    return {
      course,
      isFullCourse,
      isPurchased: isFullCourse || unlockedChapterIds.length > 0,
      unlockedChapterIds,
      accessLabel,
      amountPaid,
      progress: getCourseWatchProgress(course, watchedMap),
    };
  });
};

export const formatStoppedTimestamp = (seconds = 0) => {
  const safe = Math.max(0, Math.floor(Number(seconds) || 0));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
};

export const formatLastWatchedTime = (isoString) => {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfTarget = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  );
  const diffDays = Math.round(
    (startOfToday.getTime() - startOfTarget.getTime()) / (1000 * 60 * 60 * 24)
  );

  const timeStr = date.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });

  if (diffDays === 0) return `Today at ${timeStr}`;
  if (diffDays === 1) return `Yesterday at ${timeStr}`;
  const dateStr = date.toLocaleDateString([], {
    month: "short",
    day: "numeric",
  });
  return `${dateStr} at ${timeStr}`;
};

export const getSampleLessonVideoUrl = (lesson, index = 0, course = null) => {
  if (lesson?.videoUrl) return lesson.videoUrl;
  const subjectKey = resolveSubjectKey(lesson, course);
  return `demo://${subjectKey}/${lesson?.id || `lesson-${index}`}`;
};

const ensureVideoProgressSeeded = () => {
  if (localStorage.getItem(VIDEO_PROGRESS_SEED_KEY)) return;
  const existing = readJson(VIDEO_PROGRESS_STORAGE_KEY, null);
  const hasStaleSe8 = Boolean(existing?.["science-explorers"]?.lessons?.["se-8"]);
  if (!existing || Object.keys(existing).length === 0 || hasStaleSe8) {
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();
    writeJson(VIDEO_PROGRESS_STORAGE_KEY, {
      "foundational-maths": {
        lastLessonId: "fm-5",
        lessons: {
          "fm-5": { stoppedAt: 142, duration: 260, updatedAt: yesterday },
          "fm-6": { stoppedAt: 68, duration: 320, updatedAt: twoDaysAgo },
        },
      },
      "science-explorers": {
        lastLessonId: "se-4",
        lessons: {
          "se-4": { stoppedAt: 94, duration: 270, updatedAt: yesterday },
        },
      },
      "board-exam-mastery": {
        lastLessonId: "bem-2",
        lessons: {
          "bem-2": { stoppedAt: 138, duration: 250, updatedAt: twoDaysAgo },
        },
      },
    });
  }
  localStorage.setItem(VIDEO_PROGRESS_SEED_KEY, "1");
};

export const getVideoProgressMap = () => {
  ensureVideoProgressSeeded();
  const map = readJson(VIDEO_PROGRESS_STORAGE_KEY, {});
  return map && typeof map === "object" ? map : {};
};

export const getCourseResumeState = (courseId) => {
  const map = getVideoProgressMap();
  const entry = map[courseId];
  if (!entry || typeof entry !== "object") {
    return { lastLessonId: null, lessons: {} };
  }
  return {
    lastLessonId: entry.lastLessonId || null,
    lessons: entry.lessons && typeof entry.lessons === "object" ? entry.lessons : {},
  };
};

export const saveLessonStoppedTime = (
  courseId,
  lessonId,
  stoppedAtSeconds,
  durationSeconds = 0
) => {
  if (!courseId || !lessonId) return getVideoProgressMap();
  const cleanSeconds = Math.max(0, Math.floor(Number(stoppedAtSeconds) || 0));
  const map = getVideoProgressMap();
  const courseEntry = map[courseId] || { lastLessonId: lessonId, lessons: {} };
  const prevLesson = courseEntry.lessons?.[lessonId] || {};

  const nextMap = {
    ...map,
    [courseId]: {
      lastLessonId: lessonId,
      lessons: {
        ...(courseEntry.lessons || {}),
        [lessonId]: {
          stoppedAt: cleanSeconds,
          duration:
            Number.isFinite(durationSeconds) && durationSeconds > 0
              ? Math.floor(durationSeconds)
              : prevLesson.duration || 0,
          updatedAt: new Date().toISOString(),
        },
      },
    },
  };
  writeJson(VIDEO_PROGRESS_STORAGE_KEY, nextMap);
  return nextMap;
};

export const clearLessonStoppedTime = (courseId, lessonId) => {
  if (!courseId || !lessonId) return getVideoProgressMap();
  const map = getVideoProgressMap();
  const courseEntry = map[courseId];
  if (!courseEntry?.lessons?.[lessonId]) return map;

  const restLessons = { ...courseEntry.lessons };
  delete restLessons[lessonId];

  const nextMap = {
    ...map,
    [courseId]: {
      ...courseEntry,
      lessons: restLessons,
    },
  };
  writeJson(VIDEO_PROGRESS_STORAGE_KEY, nextMap);
  return nextMap;
};
