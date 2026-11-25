import { TOKEN_STORAGE_KEY } from "../context/AuthContext";

const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:9005/api";
const ONBOARDING_ENDPOINT = `${API_URL}/auth/onboarding`;

/**
 * Custom error carrying HTTP status so callers can handle 401/403 consistently.
 */
export class OnboardingApiError extends Error {
  constructor(message, status = 0, data = null) {
    super(message);
    this.name = "OnboardingApiError";
    this.status = status;
    this.data = data;
  }
}

/**
 * Reads the persisted JWT token using the existing AuthContext storage key.
 */
const getAuthToken = () => localStorage.getItem(TOKEN_STORAGE_KEY);

/**
 * Shared authenticated POST request to /auth/onboarding.
 */
const postOnboarding = async (payload) => {
  const token = getAuthToken();
  if (!token) {
    throw new OnboardingApiError(
      "Your session has expired. Please sign in again.",
      401
    );
  }

  let response;
  try {
    response = await fetch(ONBOARDING_ENDPOINT, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new OnboardingApiError(
      "Network error while saving your onboarding details. Please check your connection and try again.",
      0
    );
  }

  let data;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message =
      data?.message ||
      data?.error ||
      (response.status === 401
        ? "Authentication expired. Please sign in again."
        : "Failed to save onboarding details. Please try again.");
    throw new OnboardingApiError(message, response.status, data);
  }

  return data;
};

/**
 * Builds the exact Student onboarding payload required by POST /auth/onboarding.
 */
export const buildStudentOnboardingPayload = (answers = {}) => {
  const favoriteSubjects = Array.isArray(answers.favoriteSubjects)
    ? answers.favoriteSubjects.filter((item) => typeof item === "string" && item.trim() !== "")
    : [];

  return {
    grade: String(answers.grade ?? "").trim(),
    board: String(answers.board ?? "").trim(),
    learningPreferences: {
      learningStyle: String(answers.learningStyle ?? "").trim(),
      dailyStudyTime: String(answers.dailyStudyTime ?? "").trim(),
    },
    learningGoals: {
      primaryGoal: String(answers.primaryGoal ?? "").trim(),
      favoriteSubjects,
    },
  };
};

/**
 * Builds the exact Instructor onboarding payload required by POST /auth/onboarding.
 */
export const buildInstructorOnboardingPayload = (answers = {}) => {
  const parsedExperience =
    answers.experienceYears === "" ||
    answers.experienceYears === null ||
    answers.experienceYears === undefined
      ? NaN
      : Number(answers.experienceYears);

  return {
    subjectSpecialization: String(answers.subjectSpecialization ?? "").trim(),
    qualifications: String(answers.qualifications ?? "").trim(),
    experienceYears: Number.isFinite(parsedExperience) ? parsedExperience : 0,
    bio: String(answers.bio ?? "").trim(),
  };
};

/**
 * Submits Student onboarding answers to POST {{baseUrl}}/auth/onboarding.
 */
export const submitStudentOnboarding = async (payload) => {
  return postOnboarding(payload);
};

/**
 * Submits Instructor onboarding answers to POST {{baseUrl}}/auth/onboarding.
 */
export const submitInstructorOnboarding = async (payload) => {
  return postOnboarding(payload);
};
