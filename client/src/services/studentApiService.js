import { TOKEN_STORAGE_KEY } from "../context/AuthContext";
import { formatDurationFromSeconds, normalizeApiCourse } from "./instructorApiService";
import { API_BASE_URL } from "./lessonVideoService";
import { extractLessonModeration } from "../utils/lessonModerationHelpers";

const APPROVED_VIDEOS_PROBE_TTL_MS = 3000;
const approvedVideosProbeCache = new Map();

async function probeCourseHasApprovedVideos(courseId) {
  const key = String(courseId || "").trim();
  if (!key) return false;
  const cached = approvedVideosProbeCache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.promise;
  }

  const promise = requestStudentJson(`/videos?courseId=${encodeURIComponent(key)}`)
    .then((res) => {
      const list = Array.isArray(res?.data) ? res.data : [];
      return list.filter(
        (v) => extractLessonModeration(v).approvalStatus === "approved"
      ).length;
    })
    .catch(() => 0);

  approvedVideosProbeCache.set(key, {
    expiresAt: Date.now() + APPROVED_VIDEOS_PROBE_TTL_MS,
    promise,
  });
  return promise;
}

async function filterCoursesWithApprovedLessons(courses = []) {
  const candidates = (Array.isArray(courses) ? courses : []).filter((course) => {
    if (!course) return false;
    const isPublished =
      String(course.courseStatus || course.status || "").toLowerCase() ===
      "published";
    const isApproved =
      !course.approvalStatus ||
      String(course.approvalStatus).toLowerCase() === "approved";
    const hasLectures =
      Number(course.lecturesCount ?? 0) > 0 ||
      (Array.isArray(course.chapters) &&
        course.chapters.some((ch) => (ch.lessons || []).length > 0));
    return isPublished && isApproved && hasLectures;
  });

  const checks = await Promise.all(
    candidates.map(async (course) => {
      if (Array.isArray(course.chapters) && course.chapters.length > 0) {
        const approvedInChapters = course.chapters.reduce(
          (sum, ch) =>
            sum +
            (ch.lessons || []).filter(
              (l) =>
                String(l.approvalStatus || "pending").toLowerCase() ===
                "approved"
            ).length,
          0
        );
        return approvedInChapters > 0 ? course : null;
      }

      if (course.hasLessonModerationMeta) {
        if (Number(course.approvedVideosCount || 0) <= 0) return null;
        return {
          ...course,
          lecturesCount: Number(course.approvedVideosCount),
        };
      }

      const approvedCount = await probeCourseHasApprovedVideos(course.id);
      return approvedCount > 0 ? { ...course, lecturesCount: approvedCount } : null;
    })
  );

  return checks.filter(Boolean);
}

export const MONGO_OBJECT_ID_REGEX = /^[a-f\d]{24}$/i;

export const isMongoObjectId = (id) =>
  MONGO_OBJECT_ID_REGEX.test(String(id || "").trim());

const getAuthToken = () =>
  typeof window !== "undefined"
    ? window.localStorage.getItem(TOKEN_STORAGE_KEY) || ""
    : "";

async function requestStudentJson(endpoint, { method = "GET", body, requireAuth = false } = {}) {
  const token = getAuthToken();
  if (requireAuth && !token) {
    const err = new Error("Please sign in to continue.");
    err.status = 401;
    throw err;
  }

  const headers = { Accept: "application/json" };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await response.text();
  let parsed = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = { message: text };
    }
  }

  if (!response.ok || parsed?.success === false) {
    const err = new Error(
      parsed?.message || parsed?.error || `Request failed (${response.status})`
    );
    err.status = response.status;
    err.payload = parsed;
    throw err;
  }

  return parsed;
}

export const fetchPublishedCoursesApi = async (user = null) => {
  const res = await requestStudentJson("/courses");
  const list = Array.isArray(res?.data) ? res.data : [];
  const normalized = list.map((item) => normalizeApiCourse(item, user)).filter(Boolean);
  return filterCoursesWithApprovedLessons(normalized);
};

export const fetchRecommendedCoursesApi = async (user = null) => {
  const res = await requestStudentJson("/courses?recommended=true");
  const list = Array.isArray(res?.data) ? res.data : [];
  const normalized = list.map((item) => normalizeApiCourse(item, user)).filter(Boolean);
  return filterCoursesWithApprovedLessons(normalized);
};

export const fetchEnrolledCoursesApi = async (user = null) => {
  const res = await requestStudentJson("/courses/enrolled", { requireAuth: true });
  const list = Array.isArray(res?.data) ? res.data : [];
  const normalized = list
    .map((item) => {
      const course = normalizeApiCourse(item, user);
      return course ? { ...course, isEnrolled: true } : null;
    })
    .filter(Boolean);
  return filterCoursesWithApprovedLessons(normalized);
};

export const fetchSavedCoursesApi = async (user = null) => {
  const res = await requestStudentJson("/courses/saved", { requireAuth: true });
  const list = Array.isArray(res?.data) ? res.data : [];
  const normalized = list
    .map((item) => {
      const course = normalizeApiCourse(item, user);
      return course ? { ...course, isSaved: true } : null;
    })
    .filter(Boolean);
  return filterCoursesWithApprovedLessons(normalized);
};

export const fetchMyProgressApi = async (user = null) => {
  const res = await requestStudentJson("/progress/my", { requireAuth: true });
  const list = Array.isArray(res?.data) ? res.data : [];
  return list
    .map((item) => {
      const rawCourse = item?.course && typeof item.course === "object" ? item.course : null;
      const courseId = String(rawCourse?._id || rawCourse?.id || item?.course || "");
      if (!courseId) return null;
      const normalizedCourse = rawCourse
        ? normalizeApiCourse({ ...rawCourse, _id: courseId }, user)
        : null;
      return {
        ...item,
        courseId,
        course: normalizedCourse,
      };
    })
    .filter(Boolean);
};

export const buildMyLearningEntries = ({
  progressItems = [],
  enrolledCourses = [],
  user = null,
} = {}) => {
  const enrolledMap = new Map(
    (enrolledCourses || []).map((course) => [String(course.id), course])
  );
  const progressMap = new Map(
    (progressItems || []).map((entry) => [String(entry.courseId), entry])
  );

  const orderedIds = [];
  const seenIds = new Set();

  (progressItems || []).forEach((entry) => {
    const id = String(entry.courseId);
    if (!seenIds.has(id)) {
      seenIds.add(id);
      orderedIds.push(id);
    }
  });
  (enrolledCourses || []).forEach((course) => {
    const id = String(course.id);
    if (!seenIds.has(id)) {
      seenIds.add(id);
      orderedIds.push(id);
    }
  });

  return orderedIds
    .map((courseId) => {
      const enrolledCourse = enrolledMap.get(courseId) || null;
      const progressEntry = progressMap.get(courseId) || null;
      const baseCourse =
        enrolledCourse ||
        (progressEntry?.course
          ? normalizeApiCourse(progressEntry.course, user)
          : null);

      if (!baseCourse) return null;

      const enr = progressEntry || enrolledCourse?.enrollment || {};
      const unlockedChapterIds = Array.isArray(enr.unlockedLessons)
        ? enr.unlockedLessons.map((id) => String(id?._id || id))
        : [];
      const totalCount =
        Number(enr.totalVideosCount) || Number(baseCourse.lecturesCount) || 0;
      const watchedCount = Number(enr.completedVideosCount) || 0;
      const percentage = Math.min(100, Math.max(0, Number(enr.progressPercentage) || 0));
      const isFullCourse = enr.accessType === "full";
      const lastWatchedLessonId = String(
        enr.lastWatchedLesson?._id || enr.lastWatchedLesson || ""
      );
      const lastWatchedVideoId = String(
        enr.lastWatchedVideo?._id || enr.lastWatchedVideo || ""
      );

      return {
        course: { ...baseCourse, isEnrolled: true },
        isFullCourse,
        isPurchased: true,
        unlockedChapterIds,
        accessLabel: isFullCourse
          ? "Full Course"
          : unlockedChapterIds.length > 0
            ? `${unlockedChapterIds.length} Chapter${unlockedChapterIds.length === 1 ? "" : "s"}`
            : "Unlocked Chapters",
        amountPaid: Number(baseCourse.fee ?? baseCourse.price ?? 0),
        enrollment: enr,
        progress: {
          watchedIds: [],
          watchedCount,
          totalCount,
          percentage,
          isCompleted:
            enr.status === "completed" ||
            (totalCount > 0 && percentage >= 100),
          isWatched:
            enr.status === "in_progress" ||
            enr.status === "completed" ||
            watchedCount > 0 ||
            percentage > 0 ||
            Boolean(lastWatchedVideoId),
          lastWatchedLessonId,
          lastWatchedVideoId,
        },
      };
    })
    .filter(Boolean);
};

export const toggleSaveCourseApi = async (courseId, shouldSave) => {
  return requestStudentJson(`/courses/${encodeURIComponent(courseId)}/save`, {
    method: shouldSave ? "POST" : "DELETE",
    requireAuth: true,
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
  try {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
};

export const fetchCourseFeedbackApi = async (courseId) => {
  const res = await requestStudentJson(
    `/feedback?courseId=${encodeURIComponent(courseId)}`
  );
  return {
    averageRating: Number(res?.averageRating) || 0,
    ratingsCount: Number(res?.ratingsCount) || 0,
    breakdown: Array.isArray(res?.breakdown) ? res.breakdown : [],
    reviews: Array.isArray(res?.data) ? res.data : [],
  };
};

export const fetchMyFeedbackApi = async () => {
  const res = await requestStudentJson("/feedback/my", {
    requireAuth: true,
  });
  return Array.isArray(res?.data) ? res.data : [];
};

export const submitCourseFeedbackApi = async ({
  courseId,
  rating,
  description = "",
}) => {
  const res = await requestStudentJson("/feedback", {
    method: "POST",
    requireAuth: true,
    body: {
      courseId,
      rating: Number(rating),
      description: String(description || "").trim(),
    },
  });
  return {
    feedback: res?.data || null,
    isUpdated: Boolean(res?.isUpdated),
    message: res?.message || "Feedback submitted successfully",
    courseRatingSummary: res?.courseRatingSummary || null,
  };
};

export const deleteCourseFeedbackApi = async (feedbackId) => {
  const res = await requestStudentJson(
    `/feedback/${encodeURIComponent(feedbackId)}`,
    {
      method: "DELETE",
      requireAuth: true,
    }
  );
  return {
    message: res?.message || "Feedback deleted successfully",
    courseRatingSummary: res?.courseRatingSummary || null,
  };
};

export const fetchStudentCourseProgressApi = async (courseId) => {
  const res = await requestStudentJson(
    `/progress/courses/${encodeURIComponent(courseId)}`,
    { requireAuth: true }
  );
  return res?.data || null;
};

export const fetchStudentCourseDetailApi = async (courseId, user = null) => {
  const courseRes = await requestStudentJson(
    `/courses/${encodeURIComponent(courseId)}`
  );
  const rawCourse = normalizeApiCourse(courseRes?.data, user);
  if (!rawCourse) return { course: null, progressData: null };

  const isPublishedAndApproved =
    String(rawCourse.courseStatus || rawCourse.status || "").toLowerCase() ===
      "published" &&
    (!rawCourse.approvalStatus ||
      String(rawCourse.approvalStatus).toLowerCase() === "approved");
  if (!isPublishedAndApproved) {
    return { course: null, progressData: null };
  }

  const approvedChapters = (rawCourse.chapters || [])
    .map((ch, chIdx) => {
      const approvedLessons = (ch.lessons || [])
        .filter(
          (lesson) =>
            String(lesson.approvalStatus || "pending").toLowerCase() ===
            "approved"
        )
        .map((lesson, lIdx) => ({
          ...lesson,
          number: String(lIdx + 1).padStart(2, "0"),
        }));
      const chSeconds = approvedLessons.reduce(
        (sum, l) => sum + (Number(l.durationSeconds) || 0),
        0
      );
      return {
        ...ch,
        number: String(chIdx + 1).padStart(2, "0"),
        lessons: approvedLessons,
        duration:
          chSeconds > 0 ? formatDurationFromSeconds(chSeconds) : ch.duration,
      };
    })
    .filter((ch) => ch.lessons.length > 0);

  const approvedLessonIds = new Set(
    approvedChapters.flatMap((ch) => ch.lessons.map((l) => String(l.id)))
  );
  if (approvedLessonIds.size === 0) {
    return { course: null, progressData: null };
  }

  const approvedDurationSeconds = approvedChapters.reduce(
    (sum, ch) =>
      sum +
      ch.lessons.reduce((lSum, l) => lSum + (Number(l.durationSeconds) || 0), 0),
    0
  );

  const course = {
    ...rawCourse,
    chapters: approvedChapters,
    curriculum: approvedChapters,
    allChapters: rawCourse.chapters || [],
    lecturesCount: approvedLessonIds.size,
    duration:
      approvedDurationSeconds > 0
        ? formatDurationFromSeconds(approvedDurationSeconds)
        : rawCourse.duration,
  };

  let progressData = null;
  if (getAuthToken()) {
    try {
      const rawProgress = await fetchStudentCourseProgressApi(courseId);
      if (rawProgress) {
        progressData = {
          ...rawProgress,
          lessons: Array.isArray(rawProgress.lessons)
            ? rawProgress.lessons
                .map((lessonItem) => ({
                  ...lessonItem,
                  videos: (lessonItem.videos || []).filter((vid) =>
                    approvedLessonIds.has(String(vid._id || vid.id || ""))
                  ),
                }))
                .filter((lessonItem) => lessonItem.videos.length > 0)
            : [],
        };
      }
    } catch {
      progressData = null;
    }
  }

  return { course, progressData };
};

export const enrollFreeCourseApi = async (courseId) => {
  const res = await requestStudentJson(
    `/progress/courses/${encodeURIComponent(courseId)}/enroll`,
    {
      method: "POST",
      requireAuth: true,
    }
  );
  return res?.data || null;
};

export const createTransactionApi = async ({
  itemType,
  courseId,
  lessonId = null,
  paymentMethod = "mock",
  currency = "INR",
}) => {
  const res = await requestStudentJson("/transactions", {
    method: "POST",
    requireAuth: true,
    body: {
      itemType,
      courseId,
      ...(lessonId ? { lessonId } : {}),
      paymentMethod,
      currency,
    },
  });
  return res?.data || null;
};

export const updateTransactionStatusApi = async (
  transactionId,
  { status, failureReason = "" }
) => {
  const body = { status };
  if (failureReason) {
    body.failureReason = failureReason;
  }
  const res = await requestStudentJson(
    `/transactions/${encodeURIComponent(transactionId)}/status`,
    {
      method: "PATCH",
      requireAuth: true,
      body,
    }
  );
  return res?.data || null;
};

export const fetchMyTransactionsApi = async ({ status } = {}) => {
  const query = status ? `?status=${encodeURIComponent(status)}` : "";
  const res = await requestStudentJson(`/transactions/my${query}`, {
    requireAuth: true,
  });
  return Array.isArray(res?.data) ? res.data : [];
};

export const purchaseCourseOrChapterApi = async ({
  itemType,
  courseId,
  lessonId = null,
  paymentMethod = "mock",
}) => {
  const tx = await createTransactionApi({
    itemType,
    courseId,
    lessonId,
    paymentMethod,
    currency: "INR",
  });

  const txId = tx?._id || tx?.id;
  if (!txId) {
    throw new Error("Transaction initialization did not return an ID.");
  }

  return updateTransactionStatusApi(txId, { status: "success" });
};

export const updateStudentVideoProgressApi = async (
  videoId,
  { watchedSeconds = 0, isCompleted }
) => {
  const body = {
    watchedSeconds: Math.max(0, Math.round(Number(watchedSeconds) || 0)),
  };
  if (typeof isCompleted === "boolean") {
    body.isCompleted = isCompleted;
  }

  const res = await requestStudentJson(
    `/progress/videos/${encodeURIComponent(videoId)}`,
    {
      method: "PUT",
      requireAuth: true,
      body,
    }
  );
  return res?.data || null;
};
