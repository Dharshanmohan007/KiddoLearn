import { TOKEN_STORAGE_KEY } from "../context/AuthContext";
import { normalizeApiCourse } from "./instructorApiService";
import { API_BASE_URL } from "./lessonVideoService";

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
  return list.map((item) => normalizeApiCourse(item, user)).filter(Boolean);
};

export const fetchEnrolledCoursesApi = async (user = null) => {
  const res = await requestStudentJson("/courses/enrolled", { requireAuth: true });
  const list = Array.isArray(res?.data) ? res.data : [];
  return list.map((item) => normalizeApiCourse(item, user)).filter(Boolean);
};

export const fetchSavedCoursesApi = async (user = null) => {
  const res = await requestStudentJson("/courses/saved", { requireAuth: true });
  const list = Array.isArray(res?.data) ? res.data : [];
  return list.map((item) => normalizeApiCourse(item, user)).filter(Boolean);
};

export const toggleSaveCourseApi = async (courseId, shouldSave) => {
  return requestStudentJson(`/courses/${encodeURIComponent(courseId)}/save`, {
    method: shouldSave ? "POST" : "DELETE",
    requireAuth: true,
  });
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
  const course = normalizeApiCourse(courseRes?.data, user);
  if (!course) return { course: null, progressData: null };

  let progressData = null;
  if (getAuthToken()) {
    try {
      progressData = await fetchStudentCourseProgressApi(courseId);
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

export const purchaseCourseOrChapterApi = async ({
  itemType,
  courseId,
  lessonId = null,
}) => {
  const txRes = await requestStudentJson("/transactions", {
    method: "POST",
    requireAuth: true,
    body: {
      itemType,
      courseId,
      ...(lessonId ? { lessonId } : {}),
      paymentMethod: "mock",
      currency: "INR",
    },
  });

  const txId = txRes?.data?._id || txRes?.data?.id;
  if (!txId) {
    throw new Error("Transaction initialization did not return an ID.");
  }

  const completeRes = await requestStudentJson(
    `/transactions/${encodeURIComponent(txId)}/status`,
    {
      method: "PATCH",
      requireAuth: true,
      body: { status: "success" },
    }
  );

  return completeRes?.data || null;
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
