export const LESSON_MODERATION_PUBLIC_ID = "__kiddo_meta__:lesson_approval";
export const COURSE_MODERATION_PUBLIC_ID = "__kiddo_meta__:course_lesson_counts";
export const META_MARKER_URL = "https://kiddolearn.local/meta/moderation";

export const isModerationResource = (item) => {
  if (!item || typeof item !== "object") return false;
  const pubId = String(item.publicId || "").trim();
  const type = String(item.type || "").trim().toUpperCase();
  const url = String(item.url || "").trim();
  return (
    pubId === LESSON_MODERATION_PUBLIC_ID ||
    pubId === COURSE_MODERATION_PUBLIC_ID ||
    pubId.startsWith("__kiddo_meta__:") ||
    type === "MOD_META" ||
    url.startsWith("https://kiddolearn.local/meta/")
  );
};

export const stripModerationResources = (resources = []) =>
  Array.isArray(resources)
    ? resources.filter((item) => !isModerationResource(item))
    : [];

export const normalizeApprovalValue = (value, fallback = "pending") => {
  const normalized = String(value || "").trim().toLowerCase();
  if (normalized === "approved" || normalized === "rejected" || normalized === "pending") {
    return normalized;
  }
  return fallback;
};

export const extractLessonModeration = (videoDoc = {}) => {
  const resources = Array.isArray(videoDoc?.resources) ? videoDoc.resources : [];
  const metaEntry = resources.find(
    (item) =>
      item &&
      typeof item === "object" &&
      (String(item.publicId || "").trim() === LESSON_MODERATION_PUBLIC_ID ||
        String(item.type || "").trim().toUpperCase() === "MOD_META")
  );

  if (metaEntry) {
    return {
      hasMeta: true,
      approvalStatus: normalizeApprovalValue(metaEntry.title, "pending"),
      rejectionReason: String(metaEntry.meta || "").trim(),
    };
  }

  return {
    hasMeta: Boolean(videoDoc?.approvalStatus),
    approvalStatus: normalizeApprovalValue(videoDoc?.approvalStatus, "pending"),
    rejectionReason: String(videoDoc?.rejectionReason || "").trim(),
  };
};

export const buildVideoResourcesWithModeration = (
  resources = [],
  approvalStatus = "pending",
  rejectionReason = ""
) => {
  const cleanResources = stripModerationResources(resources);
  const status = normalizeApprovalValue(approvalStatus, "pending");
  return [
    ...cleanResources,
    {
      url: META_MARKER_URL,
      publicId: LESSON_MODERATION_PUBLIC_ID,
      title: status,
      type: "MOD_META",
      meta: status === "rejected" ? String(rejectionReason || "").trim() : "",
    },
  ];
};

export const computeLessonModerationStats = (chapters = []) => {
  let approvedCount = 0;
  let pendingCount = 0;
  let rejectedCount = 0;
  let totalCount = 0;

  (Array.isArray(chapters) ? chapters : []).forEach((ch) => {
    (Array.isArray(ch?.lessons) ? ch.lessons : []).forEach((lesson) => {
      totalCount += 1;
      const status = normalizeApprovalValue(lesson?.approvalStatus, "pending");
      if (status === "approved") approvedCount += 1;
      else if (status === "rejected") rejectedCount += 1;
      else pendingCount += 1;
    });
  });

  return { approvedCount, pendingCount, rejectedCount, totalCount };
};

export const extractCourseModerationSummary = (courseDoc = {}) => {
  const resources = Array.isArray(courseDoc?.rawResources)
    ? courseDoc.rawResources
    : Array.isArray(courseDoc?.resources)
      ? courseDoc.resources
      : [];

  const metaEntry = resources.find(
    (item) =>
      item &&
      typeof item === "object" &&
      (String(item.publicId || "").trim() === COURSE_MODERATION_PUBLIC_ID ||
        String(item.type || "").trim().toUpperCase() === "MOD_META")
  );

  if (!metaEntry) {
    return {
      hasMeta: false,
      approvedCount: 0,
      pendingCount: 0,
      rejectedCount: 0,
      rawMetaResource: null,
    };
  }

  const rawMeta = String(metaEntry.meta || "");
  const parseCount = (key) => {
    const match = rawMeta.match(new RegExp(`${key}=(\\d+)`, "i"));
    return match ? Number(match[1]) || 0 : 0;
  };

  return {
    hasMeta: true,
    approvedCount: parseCount("approved"),
    pendingCount: parseCount("pending"),
    rejectedCount: parseCount("rejected"),
    rawMetaResource: metaEntry,
  };
};

export const buildCourseModerationMetaResource = (
  stats = { approvedCount: 0, pendingCount: 0, rejectedCount: 0 }
) => ({
  url: META_MARKER_URL,
  publicId: COURSE_MODERATION_PUBLIC_ID,
  title:
    Number(stats.approvedCount) > 0
      ? "has-approved-lessons"
      : "no-approved-lessons",
  type: "MOD_META",
  meta: `approved=${Number(stats.approvedCount) || 0}&pending=${Number(stats.pendingCount) || 0}&rejected=${Number(stats.rejectedCount) || 0}`,
});

export const buildCourseResourcesWithModeration = (
  resources = [],
  stats = { approvedCount: 0, pendingCount: 0, rejectedCount: 0 }
) => [
  ...stripModerationResources(resources),
  buildCourseModerationMetaResource(stats),
];
