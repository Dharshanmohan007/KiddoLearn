import { TOKEN_STORAGE_KEY } from "../context/AuthContext";
import { formatFileSize, getLessonVideoUrl } from "./instructorCourseService";
import { BACKEND_ORIGIN, resolvePlaybackUrl } from "./lessonVideoService";
import {
  buildCourseResourcesWithModeration,
  buildVideoResourcesWithModeration,
  computeLessonModerationStats,
  extractCourseModerationSummary,
  extractLessonModeration,
  isModerationResource,
  stripModerationResources,
} from "../utils/lessonModerationHelpers";

const RAW_API_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:9005/api"
).replace(/\/+$/, "");

const API_URL = RAW_API_URL.endsWith("/api")
  ? RAW_API_URL
  : `${RAW_API_URL}/api`;

export class InstructorApiError extends Error {
  constructor(message, status = 0, data = null) {
    super(message);
    this.name = "InstructorApiError";
    this.status = status;
    this.data = data;
  }
}

const getAuthToken = () => localStorage.getItem(TOKEN_STORAGE_KEY);

const extractErrorMessage = (data, status) => {
  if (data?.message) return data.message;
  if (data?.error) return data.error;
  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    const first = data.errors[0];
    return typeof first === "string"
      ? first
      : first?.message || first?.msg || "Validation failed.";
  }
  if (status === 401) return "Authentication expired. Please sign in again.";
  if (status === 403) return "You are not authorized to perform this action.";
  if (status === 404) return "Requested record was not found.";
  return "Request failed. Please try again.";
};

async function requestJson(endpoint, { method = "GET", body } = {}) {
  const token = getAuthToken();
  if (!token) {
    throw new InstructorApiError(
      "Your session has expired. Please sign in again.",
      401
    );
  }

  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  const headers = {
    Accept: "application/json",
    Authorization: `Bearer ${token}`,
  };
  if (body !== undefined && !isFormData) {
    headers["Content-Type"] = "application/json";
  }

  let response;
  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      method,
      headers,
      body:
        body === undefined
          ? undefined
          : isFormData
            ? body
            : JSON.stringify(body),
    });
  } catch {
    throw new InstructorApiError(
      "Network error while connecting to the server. Please check your connection and retry.",
      0
    );
  }

  let data = null;
  const text = await response.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok || data?.success === false) {
    throw new InstructorApiError(
      extractErrorMessage(data, response.status),
      response.status,
      data
    );
  }

  return data;
}

const unwrapArray = (payload, keys = []) => {
  if (Array.isArray(payload)) return payload;
  for (const key of keys) {
    if (Array.isArray(payload?.[key])) return payload[key];
    if (Array.isArray(payload?.data?.[key])) return payload.data[key];
  }
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.results)) return payload.results;
  return [];
};

const unwrapObject = (payload, keys = []) => {
  if (!payload || typeof payload !== "object") return null;
  for (const key of keys) {
    if (
      payload[key] &&
      typeof payload[key] === "object" &&
      !Array.isArray(payload[key])
    ) {
      return payload[key];
    }
    if (
      payload.data?.[key] &&
      typeof payload.data[key] === "object" &&
      !Array.isArray(payload.data[key])
    ) {
      return payload.data[key];
    }
  }
  if (
    payload.data &&
    typeof payload.data === "object" &&
    !Array.isArray(payload.data)
  ) {
    return payload.data;
  }
  if (payload._id || payload.id) return payload;
  return null;
};

export const buildMediaPublicId = (url = "", prefix = "media") => {
  const cleanUrl = String(url || "").trim();
  if (!cleanUrl) return "";

  const uploadMatch = cleanUrl.match(
    /\/upload\/(?:v\d+\/)?([^?#]+?)(?:\.[a-z0-9]+)?(?:[?#]|$)/i
  );
  if (uploadMatch?.[1]) {
    return uploadMatch[1];
  }

  const slug = cleanUrl
    .replace(/^https?:\/\//i, "")
    .replace(/^data:[^;]+;base64,/, "")
    .slice(0, 32)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");

  return `${prefix}_${slug || Date.now().toString(36)}`;
};

export const formatDurationFromSeconds = (durationInput) => {
  if (typeof durationInput === "string" && /[a-z:]/i.test(durationInput)) {
    return durationInput.trim();
  }
  const totalSeconds = Math.max(0, Math.round(Number(durationInput) || 0));
  if (totalSeconds === 0) return "00:00";

  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;

  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
};

export const parseDurationToSeconds = (durationInput) => {
  if (typeof durationInput === "number" && Number.isFinite(durationInput)) {
    return Math.max(0, Math.round(durationInput));
  }
  const raw = String(durationInput ?? "").trim();
  if (!raw) return 0;

  if (/^\d+$/.test(raw)) {
    return Math.max(0, parseInt(raw, 10));
  }

  if (raw.includes(":")) {
    const parts = raw
      .split(":")
      .map((p) => Number(p.trim()))
      .filter((n) => Number.isFinite(n));
    if (parts.length === 2) {
      return Math.max(0, parts[0] * 60 + parts[1]);
    }
    if (parts.length === 3) {
      return Math.max(0, parts[0] * 3600 + parts[1] * 60 + parts[2]);
    }
  }

  const hrs = Number(raw.match(/(\d+)\s*h/i)?.[1] || 0);
  const mins = Number(raw.match(/(\d+)\s*m/i)?.[1] || 0);
  const secs = Number(raw.match(/(\d+)\s*s/i)?.[1] || 0);
  const computed = hrs * 3600 + mins * 60 + secs;
  return Number.isFinite(computed) ? Math.max(0, computed) : 0;
};

export const normalizeApiVideo = (raw, index = 0, fallbackChapterId = "") => {
  if (!raw || typeof raw !== "object") return null;
  const id = String(raw._id || raw.id || `vid-${index + 1}`);
  const order = Number(raw.order) || index + 1;
  const videoUrl = raw.video?.url || raw.videoUrl || getLessonVideoUrl(raw) || "";
  const durationSeconds = parseDurationToSeconds(raw.duration);
  const rawResources = Array.isArray(raw.resources) ? raw.resources : [];
  const mod = extractLessonModeration({ ...raw, resources: rawResources });

  return {
    id,
    _id: raw._id || raw.id || id,
    lessonId: String(
      raw.lesson?._id || raw.lesson || raw.lessonId || fallbackChapterId
    ),
    number: String(order).padStart(2, "0"),
    order,
    heading: raw.heading || raw.title || `Lesson ${order}`,
    title: raw.heading || raw.title || `Lesson ${order}`,
    description: raw.description || "",
    video: raw.video || (videoUrl ? { url: videoUrl, publicId: "" } : null),
    videoUrl,
    videoName:
      raw.video?.originalName ||
      raw.video?.publicId ||
      raw.videoName ||
      videoUrl ||
      "",
    fileSize:
      raw.fileSize ||
      (Number(raw.video?.size) > 0 ? formatFileSize(raw.video.size) : ""),
    rawResources,
    resources: stripModerationResources(rawResources),
    durationSeconds,
    duration: formatDurationFromSeconds(durationSeconds),
    free: Boolean(raw.free ?? raw.isFreePreview),
    approvalStatus: mod.approvalStatus,
    rejectionReason: mod.rejectionReason,
    createdAt: raw.createdAt || null,
    updatedAt: raw.updatedAt || null,
  };
};

export const normalizeApiChapter = (raw, index = 0) => {
  if (!raw || typeof raw !== "object") return null;
  const id = String(raw._id || raw.id || `ch-${index + 1}`);
  const order = Number(raw.order) || index + 1;
  const nestedVideos = Array.isArray(raw.videos)
    ? raw.videos
    : Array.isArray(raw.lessons)
      ? raw.lessons
      : [];

  const lessons = nestedVideos
    .map((v, vIdx) => normalizeApiVideo(v, vIdx, id))
    .filter(Boolean)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  const totalSeconds = lessons.reduce(
    (sum, item) => sum + (Number(item.durationSeconds) || 0),
    0
  );

  return {
    id,
    _id: raw._id || raw.id || id,
    courseId: String(raw.course?._id || raw.course || ""),
    number: String(order).padStart(2, "0"),
    order,
    heading: raw.heading || raw.title || `Chapter ${order}`,
    title: raw.heading || raw.title || `Chapter ${order}`,
    price: Number(raw.price ?? 0),
    resources: Array.isArray(raw.resources) ? raw.resources : [],
    duration:
      totalSeconds > 0
        ? formatDurationFromSeconds(totalSeconds)
        : raw.duration || "",
    lessons,
    createdAt: raw.createdAt || null,
    updatedAt: raw.updatedAt || null,
  };
};

export const normalizeApiCourse = (raw, user = null) => {
  if (!raw || typeof raw !== "object") return null;
  const id = String(raw._id || raw.id || "");

  const authors = Array.isArray(raw.authors) ? raw.authors.filter(Boolean) : [];
  const profile = user?.profile || {};
  const fallbackName =
    `${profile.firstName || ""} ${profile.lastName || ""}`.trim() ||
    user?.name ||
    "Educator";

  const instructorName =
    authors[0] ||
    (typeof raw.instructor === "string"
      ? raw.instructor
      : raw.instructor?.name ||
        `${raw.instructor?.profile?.firstName || ""} ${raw.instructor?.profile?.lastName || ""}`.trim()) ||
    fallbackName;

  const rawThumbnailUrl =
    raw.thumbnail?.url ||
    (typeof raw.thumbnail === "string" ? raw.thumbnail : "") ||
    raw.image ||
    "";
  const thumbnailUrl = resolvePlaybackUrl(rawThumbnailUrl, raw.thumbnail?.provider);

  const rawIntroUrl =
    raw.introVideo && typeof raw.introVideo === "object"
      ? raw.introVideo.url || raw.introVideo.videoUrl || ""
      : typeof raw.introVideo === "string"
        ? raw.introVideo
        : "";
  const resolvedIntroUrl = resolvePlaybackUrl(
    rawIntroUrl,
    typeof raw.introVideo === "object" ? raw.introVideo?.provider : undefined
  );

  const introVideoObj =
    raw.introVideo && typeof raw.introVideo === "object"
      ? {
          ...raw.introVideo,
          url: resolvedIntroUrl,
          videoUrl: resolvedIntroUrl,
          name:
            raw.introVideo.name ||
            raw.introVideo.originalName ||
            raw.introVideo.title ||
            raw.introVideo.publicId ||
            resolvedIntroUrl ||
            "",
        }
      : resolvedIntroUrl
        ? { url: resolvedIntroUrl, videoUrl: resolvedIntroUrl, name: resolvedIntroUrl }
        : null;

  const rawChapters = Array.isArray(raw.lessons)
    ? raw.lessons
    : Array.isArray(raw.chapters)
      ? raw.chapters
      : Array.isArray(raw.curriculum)
        ? raw.curriculum
        : [];

  const chapters = rawChapters
    .map((ch, idx) => normalizeApiChapter(ch, idx))
    .filter(Boolean)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  const fee = Number(raw.fee ?? raw.price ?? 0);
  const rawResourcesList = Array.isArray(raw.resources) ? raw.resources : [];
  const normalizedResources = stripModerationResources(rawResourcesList).map((item) =>
    item && typeof item === "object" && item.url
      ? {
          ...item,
          url: resolvePlaybackUrl(item.url, item.provider),
        }
      : item
  );
  const courseModSummary = extractCourseModerationSummary({
    rawResources: rawResourcesList,
  });
  const chapterStats =
    chapters.length > 0 ? computeLessonModerationStats(chapters) : null;
  const eduLevel = raw.eduLevel || raw.gradeLabel || raw.level || "";
  const eduCategory = raw.eduCategory || raw.board || "";
  const specialization = raw.specialization || raw.category || "";
  const targetAudience = Array.isArray(raw.targetAudience)
    ? raw.targetAudience
    : Array.isArray(raw.whoThisCourseIsFor)
      ? raw.whoThisCourseIsFor
      : [];

  return {
    ...raw,
    id,
    _id: raw._id || raw.id || id,
    isApiCourse: true,
    heading: raw.heading || raw.title || "Untitled Course",
    title: raw.heading || raw.title || "Untitled Course",
    description: raw.description || raw.overview || "",
    overview: raw.description || raw.overview || "",
    authors,
    languages: Array.isArray(raw.languages) ? raw.languages : [],
    thumbnail:
      raw.thumbnail && typeof raw.thumbnail === "object"
        ? {
            ...raw.thumbnail,
            url: thumbnailUrl,
          }
        : thumbnailUrl
          ? { url: thumbnailUrl, publicId: buildMediaPublicId(thumbnailUrl, "courses/thumb") }
          : null,
    image: thumbnailUrl,
    introVideo: introVideoObj,
    whatYouWillLearn: Array.isArray(raw.whatYouWillLearn)
      ? raw.whatYouWillLearn
      : Array.isArray(raw.highlights)
        ? raw.highlights
        : [],
    highlights: Array.isArray(raw.whatYouWillLearn)
      ? raw.whatYouWillLearn
      : Array.isArray(raw.highlights)
        ? raw.highlights
        : [],
    courseIncludes: Array.isArray(raw.courseIncludes) ? raw.courseIncludes : [],
    prerequisites: Array.isArray(raw.prerequisites) ? raw.prerequisites : [],
    targetAudience,
    whoThisCourseIsFor: targetAudience,
    rawResources: rawResourcesList,
    resources: normalizedResources,
    courseModerationMetaResource: courseModSummary.rawMetaResource,
    hasLessonModerationMeta: courseModSummary.hasMeta || chapters.length > 0,
    eduLevel,
    gradeLabel: eduLevel,
    level: eduLevel,
    eduCategory,
    board: raw.board || eduCategory || "",
    category: specialization || eduCategory,
    specialization,
    skillLevel: raw.skillLevel || "All Levels",
    captions: Boolean(raw.captions),
    certification: Boolean(raw.certification),
    appSupport: Boolean(raw.appSupport),
    status: raw.status || "draft",
    courseStatus: raw.status || "draft",
    approvalStatus: raw.approvalStatus
      ? String(raw.approvalStatus).toLowerCase()
      : undefined,
    rejectionReason: raw.rejectionReason || "",
    approvedVideosCount: chapterStats
      ? chapterStats.approvedCount
      : courseModSummary.hasMeta
        ? courseModSummary.approvedCount
        : Number(raw.approvedVideosCount) || 0,
    pendingVideosCount: chapterStats
      ? chapterStats.pendingCount
      : courseModSummary.hasMeta
        ? courseModSummary.pendingCount
        : Number(raw.pendingVideosCount) || 0,
    rejectedVideosCount: chapterStats
      ? chapterStats.rejectedCount
      : courseModSummary.hasMeta
        ? courseModSummary.rejectedCount
        : Number(raw.rejectedVideosCount) || 0,
    price: fee,
    fee,
    originalFee: Number(raw.originalFee) || 0,
    rating: Number(raw.averageRating ?? raw.rating) || 0,
    reviewCount: Number(raw.ratingsCount ?? raw.reviewCount ?? raw.reviewsCount) || 0,
    enrolledCount: Number(raw.enrolledCount ?? raw.enrolled) || 0,
    duration:
      raw.duration ||
      (Number(raw.totalDuration) > 0
        ? formatDurationFromSeconds(raw.totalDuration)
        : "Self-paced"),
    instructor: {
      name: instructorName,
      designation: specialization || "KiddoLearn Educator",
    },
    chapters,
    curriculum: chapters,
    createdAt: raw.createdAt || new Date().toISOString(),
    updatedAt: raw.updatedAt || raw.createdAt || new Date().toISOString(),
  };
};

const isValidMediaReference = (value = "") => {
  const clean = String(value || "").trim();
  return (
    Boolean(clean) &&
    !clean.startsWith("data:") &&
    !clean.startsWith("blob:") &&
    (/^https?:\/\//i.test(clean) || clean.startsWith("/uploads/"))
  );
};

const toStoredMediaUrl = (value = "") => {
  const clean = String(value || "").trim();
  if (!clean) return "";
  if (BACKEND_ORIGIN && clean.startsWith(`${BACKEND_ORIGIN}/uploads/`)) {
    return clean.slice(BACKEND_ORIGIN.length);
  }
  return clean;
};

const appendStringListField = (fd, key, list) => {
  const clean = Array.isArray(list)
    ? list.map((item) => String(item || "").trim()).filter(Boolean)
    : [];
  fd.append(key, JSON.stringify(clean));
};

export const buildCourseApiPayload = (formData, status = "published") => {
  const fd = new FormData();

  fd.append("heading", String(formData.heading || "").trim());
  fd.append(
    "description",
    String(formData.subHeading || formData.description || "").trim()
  );
  appendStringListField(fd, "authors", formData.authors);
  appendStringListField(fd, "languages", formData.languages);
  appendStringListField(fd, "whatYouWillLearn", formData.whatYouWillLearn);
  appendStringListField(fd, "courseIncludes", formData.courseIncludes);
  appendStringListField(fd, "prerequisites", formData.prerequisites);
  appendStringListField(
    fd,
    "targetAudience",
    formData.whoThisCourseIsFor || formData.targetAudience
  );

  fd.append("eduLevel", String(formData.eduLevel || formData.level || "").trim());
  fd.append("eduCategory", String(formData.eduCategory || "").trim());
  fd.append("specialization", String(formData.specialization || "").trim());
  fd.append("skillLevel", String(formData.skillLevel || "All Levels").trim());

  const rawPrice = formData.price ?? formData.fee ?? 0;
  const numericPrice = Number(rawPrice);
  fd.append(
    "price",
    String(Number.isFinite(numericPrice) && numericPrice >= 0 ? numericPrice : 0)
  );

  if (formData.captions !== undefined) {
    fd.append("captions", String(Boolean(formData.captions)));
  }
  if (formData.certification !== undefined) {
    fd.append("certification", String(Boolean(formData.certification)));
  }
  if (formData.appSupport !== undefined) {
    fd.append("appSupport", String(Boolean(formData.appSupport)));
  }
  fd.append("status", status);

  if (typeof File !== "undefined" && formData.thumbnail instanceof File) {
    fd.append("thumbnail", formData.thumbnail);
  } else if (formData.removeThumbnail) {
    fd.append("thumbnail", JSON.stringify({ url: "", publicId: "" }));
  } else {
    const thumbUrl = String(formData.thumbnailUrl || "").trim();
    if (isValidMediaReference(thumbUrl)) {
      const storedThumbUrl = toStoredMediaUrl(thumbUrl);
      fd.append(
        "thumbnail",
        JSON.stringify({
          url: storedThumbUrl,
          publicId:
            formData.thumbnailPublicId ||
            buildMediaPublicId(storedThumbUrl, "courses/thumb"),
        })
      );
    }
  }

  if (typeof File !== "undefined" && formData.introVideo instanceof File) {
    fd.append("introVideo", formData.introVideo);
  } else if (formData.removeIntroVideo) {
    fd.append("introVideo", JSON.stringify({ url: "", publicId: "" }));
  } else {
    const introUrl = String(
      formData.introVideoUrl || formData.introVideo?.url || ""
    ).trim();
    if (isValidMediaReference(introUrl)) {
      const storedIntroUrl = toStoredMediaUrl(introUrl);
      fd.append(
        "introVideo",
        JSON.stringify({
          url: storedIntroUrl,
          publicId:
            formData.introVideoPublicId ||
            formData.introVideo?.publicId ||
            buildMediaPublicId(storedIntroUrl, "courses/intro"),
        })
      );
    }
  }

  const rawResourceFiles = Array.isArray(formData.resources?.files)
    ? formData.resources.files
    : Array.isArray(formData.resources)
      ? formData.resources
      : [];

  const resourceLinks = [];
  rawResourceFiles.forEach((item) => {
    if (typeof File !== "undefined" && item instanceof File) {
      fd.append("resources", item);
      return;
    }
    const url = String(item?.url || "").trim();
    if (url && !url.startsWith("data:") && !url.startsWith("blob:")) {
      const storedUrl = toStoredMediaUrl(url);
      resourceLinks.push({
        ...item,
        url: storedUrl,
        publicId: item.publicId || buildMediaPublicId(storedUrl, "courses/res"),
      });
    }
  });

  (formData.resources?.youtubeLinks || []).forEach((rawUrl, idx) => {
    const url = String(rawUrl || "").trim();
    if (url) {
      resourceLinks.push({
        url,
        title: `YouTube Resource ${idx + 1}`,
        type: "LINK",
        meta: "YouTube Link",
        publicId: buildMediaPublicId(url, "courses/res"),
      });
    }
  });

  (formData.resources?.webLinks || []).forEach((rawUrl, idx) => {
    const url = String(rawUrl || "").trim();
    if (url) {
      resourceLinks.push({
        url,
        title: `Web Reference ${idx + 1}`,
        type: "LINK",
        meta: "External Link",
        publicId: buildMediaPublicId(url, "courses/res"),
      });
    }
  });

  if (formData._courseModerationResource && !isModerationResource(resourceLinks[resourceLinks.length - 1])) {
    resourceLinks.push(formData._courseModerationResource);
  }

  if (resourceLinks.length > 0 || Boolean(formData.id)) {
    fd.append("resources", JSON.stringify(resourceLinks));
  }

  if (Array.isArray(formData.courseContent) && formData.courseContent.length > 0) {
    fd.append("courseContent", JSON.stringify(formData.courseContent));
  }

  return fd;
};

/* ================= COURSE MODULE APIs ================= */

export const fetchMyInstructorCourses = async (user = null) => {
  const res = await requestJson("/courses/my");
  const list = unwrapArray(res, ["courses", "items"]);
  return list.map((item) => normalizeApiCourse(item, user)).filter(Boolean);
};

export const fetchCourseById = async (courseId, user = null) => {
  const res = await requestJson(`/courses/${encodeURIComponent(courseId)}`);
  const obj = unwrapObject(res, ["course"]);
  return normalizeApiCourse(obj, user);
};

export const createInstructorCourseApi = async (payload, user = null) => {
  let requestBody = payload;
  if (payload && !(payload instanceof FormData)) {
    const fd = new FormData();
    Object.entries(payload).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (
          key === "thumbnailPreview" &&
          typeof value === "string" &&
          value.startsWith("data:")
        ) {
          return;
        }
        if (value instanceof File) {
          fd.append(key, value);
        } else {
          fd.append(
            key,
            typeof value === "object" ? JSON.stringify(value) : String(value)
          );
        }
      }
    });
    requestBody = fd;
  }

  const res = await requestJson("/courses", {
    method: "POST",
    body: requestBody,
  });
  const obj = unwrapObject(res, ["course"]);
  return normalizeApiCourse(obj, user);
};

export const updateInstructorCourseApi = async (courseId, payload, user = null) => {
  let requestBody = payload;
  if (payload && !(payload instanceof FormData)) {
    const fd = new FormData();
    Object.entries(payload).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        fd.append(
          key,
          typeof value === "object" && !(value instanceof File)
            ? JSON.stringify(value)
            : String(value)
        );
      }
    });
    requestBody = fd;
  }

  const res = await requestJson(`/courses/${encodeURIComponent(courseId)}`, {
    method: "PATCH",
    body: requestBody,
  });
  const obj = unwrapObject(res, ["course"]);
  return normalizeApiCourse(obj, user);
};

export const deleteInstructorCourseApi = async (courseId) => {
  return requestJson(`/courses/${encodeURIComponent(courseId)}`, {
    method: "DELETE",
  });
};

/* ================= CHAPTER MODULE APIs (/lessons) ================= */

export const fetchChaptersByCourseApi = async (courseId) => {
  const res = await requestJson(
    `/lessons?courseId=${encodeURIComponent(courseId)}`
  );
  const list = unwrapArray(res, ["lessons", "chapters", "items"]);
  return list
    .map((ch, idx) => normalizeApiChapter(ch, idx))
    .filter(Boolean)
    .sort((a, b) => (a.order || 0) - (b.order || 0));
};

export const fetchChapterByIdApi = async (lessonId) => {
  const res = await requestJson(`/lessons/${encodeURIComponent(lessonId)}`);
  const obj = unwrapObject(res, ["lesson", "chapter"]);
  return normalizeApiChapter(obj, 0);
};

export const resubmitCourseApi = async (courseId) => {
  const res = await requestJson(
    `/courses/${encodeURIComponent(courseId)}/resubmit`,
    { method: "PATCH" }
  );
  return res?.data || res;
};

export const createChapterApi = async ({
  course,
  heading,
  price,
  order,
  resources = [],
}) => {
  const res = await requestJson("/lessons", {
    method: "POST",
    body: {
      course,
      heading: String(heading || "").trim(),
      price: Number(price) || 0,
      order: Number(order) || 1,
      resources,
    },
  });
  const obj = unwrapObject(res, ["lesson", "chapter"]);
  return normalizeApiChapter(obj, Math.max(0, (Number(order) || 1) - 1));
};

export const updateChapterApi = async (
  lessonId,
  { heading, price, order, resources }
) => {
  const body = {};
  if (heading !== undefined) body.heading = String(heading).trim();
  if (price !== undefined) body.price = Number(price) || 0;
  if (order !== undefined) body.order = Number(order) || 1;
  if (resources !== undefined) body.resources = resources;

  const res = await requestJson(`/lessons/${encodeURIComponent(lessonId)}`, {
    method: "PATCH",
    body,
  });
  const obj = unwrapObject(res, ["lesson", "chapter"]);
  return normalizeApiChapter(obj, Math.max(0, (Number(order) || 1) - 1));
};

export const deleteChapterApi = async (lessonId) => {
  return requestJson(`/lessons/${encodeURIComponent(lessonId)}`, {
    method: "DELETE",
  });
};

/* ================= LESSON / VIDEO MODULE APIs (/videos) ================= */

export const fetchVideosByChapterApi = async (lessonId) => {
  const res = await requestJson(
    `/videos?lessonId=${encodeURIComponent(lessonId)}`
  );
  const list = unwrapArray(res, ["videos", "lessons", "items"]);
  return list
    .map((vid, idx) => normalizeApiVideo(vid, idx, lessonId))
    .filter(Boolean)
    .sort((a, b) => (a.order || 0) - (b.order || 0));
};

export const fetchVideoByIdApi = async (videoId) => {
  const res = await requestJson(`/videos/${encodeURIComponent(videoId)}`);
  const obj = res?.data && typeof res.data === "object" ? res.data : res;
  return normalizeApiVideo(obj, 0);
};

export const createVideoApi = async ({
  lesson,
  heading,
  description,
  video,
  resources = [],
  duration,
  order,
}) => {
  const res = await requestJson("/videos", {
    method: "POST",
    body: {
      lesson,
      heading: String(heading || "").trim(),
      description: String(description || "").trim(),
      video,
      resources,
      duration: parseDurationToSeconds(duration),
      order: Number(order) || 1,
    },
  });
  const obj = unwrapObject(res, ["video"]);
  return normalizeApiVideo(obj, Math.max(0, (Number(order) || 1) - 1), lesson);
};

export const updateVideoApi = async (
  videoId,
  { heading, description, video, resources, duration, order }
) => {
  const body = {};
  if (heading !== undefined) body.heading = String(heading).trim();
  if (description !== undefined) body.description = String(description).trim();
  if (video !== undefined) body.video = video;
  if (resources !== undefined) body.resources = resources;
  if (duration !== undefined) body.duration = parseDurationToSeconds(duration);
  if (order !== undefined) body.order = Number(order) || 1;

  const res = await requestJson(`/videos/${encodeURIComponent(videoId)}`, {
    method: "PATCH",
    body,
  });
  const obj = unwrapObject(res, ["video"]);
  return normalizeApiVideo(obj, Math.max(0, (Number(order) || 1) - 1));
};

export const deleteVideoApi = async (videoId) => {
  return requestJson(`/videos/${encodeURIComponent(videoId)}`, {
    method: "DELETE",
  });
};

export const syncCourseModerationStateApi = async ({
  course,
  chapters = [],
  user = null,
}) => {
  if (!course?.id) return null;
  const stats = computeLessonModerationStats(chapters);
  const courseApproved =
    String(course.approvalStatus || course.status || "").toLowerCase() === "approved";
  const nextCourseStatus =
    courseApproved && stats.approvedCount > 0 ? "published" : "draft";
  const nextCourseResources = buildCourseResourcesWithModeration(
    course.rawResources || course.resources || [],
    stats
  );
  const updatedCourse = await updateInstructorCourseApi(
    course.id,
    {
      status: nextCourseStatus,
      resources: nextCourseResources,
    },
    user
  );
  return {
    course: updatedCourse,
    courseStatus: nextCourseStatus,
    stats,
  };
};

async function moderateVideoClientSide(
  videoId,
  targetStatus,
  reason = "",
  { lesson = null, course = null, chapters = [] } = {}
) {
  const sourceLesson = lesson || (await fetchVideoByIdApi(videoId));
  const nextVideoResources = buildVideoResourcesWithModeration(
    sourceLesson?.rawResources || sourceLesson?.resources || [],
    targetStatus,
    reason
  );

  const updatedVideo = await updateVideoApi(videoId, {
    resources: nextVideoResources,
  });

  const nextChapters = (Array.isArray(chapters) ? chapters : []).map((ch) => ({
    ...ch,
    lessons: (ch.lessons || []).map((item) =>
      item.id === updatedVideo.id
        ? {
            ...item,
            approvalStatus: updatedVideo.approvalStatus,
            rejectionReason: updatedVideo.rejectionReason,
            rawResources: updatedVideo.rawResources,
            resources: updatedVideo.resources,
          }
        : item
    ),
  }));

  const fallbackChapters =
    nextChapters.length > 0 ? nextChapters : [{ lessons: [updatedVideo] }];
  const stats = computeLessonModerationStats(fallbackChapters);

  let courseStatus = null;
  let autoPublished = false;

  if (course?.id) {
    const courseApproved =
      String(course.status || course.approvalStatus || "").toLowerCase() ===
      "approved";
    const wasPublished =
      String(course.courseStatus || "").toLowerCase() === "published";
    courseStatus = courseApproved && stats.approvedCount > 0 ? "published" : "draft";
    autoPublished = !wasPublished && courseStatus === "published";

    await updateInstructorCourseApi(course.id, {
      status: courseStatus,
      resources: buildCourseResourcesWithModeration(
        course.rawResources || course.resources || [],
        stats
      ),
    });
  }

  return {
    video: updatedVideo,
    courseStatus,
    approvedLessonsCount: stats.approvedCount,
    pendingLessonsCount: stats.pendingCount,
    rejectedLessonsCount: stats.rejectedCount,
    autoPublished,
  };
}

export const approveVideoApi = async (videoId, options = {}) =>
  moderateVideoClientSide(videoId, "approved", "", options);

export const rejectVideoApi = async (videoId, reason = "", options = {}) =>
  moderateVideoClientSide(videoId, "rejected", reason, options);
