import { TOKEN_STORAGE_KEY } from "../context/AuthContext";
import { API_BASE_URL } from "./lessonVideoService";

function getAuthToken() {
  if (typeof window === "undefined") return "";
  return (
    window.localStorage.getItem(TOKEN_STORAGE_KEY) ||
    window.localStorage.getItem("token") ||
    ""
  );
}

async function requestQuizJson(endpoint, { method = "GET", body } = {}) {
  const token = getAuthToken();
  if (!token) {
    const err = new Error("Please sign in to continue.");
    err.status = 401;
    throw err;
  }

  const headers = {
    Accept: "application/json",
    Authorization: `Bearer ${token}`,
  };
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

export async function fetchInstructorCourseQuizzes(courseId) {
  const res = await requestQuizJson(`/quizzes/instructor/${courseId}`);
  return Array.isArray(res?.data) ? res.data : [];
}

export async function upsertQuizApi(payload) {
  return requestQuizJson("/quizzes", { method: "POST", body: payload });
}

export async function deleteQuizApi(quizId) {
  return requestQuizJson(`/quizzes/${quizId}`, { method: "DELETE" });
}

export async function fetchStudentQuizApi(quizId) {
  const res = await requestQuizJson(`/quizzes/${quizId}`);
  return res?.data || null;
}

export async function submitQuizAttemptApi(quizId, answers) {
  return requestQuizJson(`/quizzes/${quizId}/submit`, {
    method: "POST",
    body: { answers },
  });
}

export async function fetchMyQuizAttemptsApi(quizId) {
  const res = await requestQuizJson(`/quizzes/${quizId}/my-attempts`);
  return Array.isArray(res?.data) ? res.data : [];
}

export async function fetchCourseQuizProgressApi(courseId) {
  const res = await requestQuizJson(`/progress/courses/${courseId}`);
  return res?.data || null;
}

export async function fetchCourseCertificateApi(courseId) {
  const res = await requestQuizJson(`/progress/courses/${courseId}/certificate`);
  return res?.data || null;
}
