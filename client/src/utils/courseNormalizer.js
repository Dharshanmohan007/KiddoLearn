import {
  computeLessonModerationStats,
  extractCourseModerationSummary,
  extractLessonModeration,
  stripModerationResources,
} from "./lessonModerationHelpers";

export function formatDurationSeconds(totalSeconds = 0) {
  const sec = Number(totalSeconds) || 0;
  if (sec <= 0) return "0m";
  const hrs = Math.floor(sec / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  if (hrs > 0 && mins > 0) return `${hrs}h ${mins}m`;
  if (hrs > 0) return `${hrs}h`;
  return `${Math.max(1, mins)}m`;
}

export function formatVideoDuration(seconds = 0) {
  const sec = Math.max(0, Math.round(Number(seconds) || 0));
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

export function normalizeCourse(doc) {
  if (!doc) return null;

  const instObj = doc.instructor && typeof doc.instructor === "object" ? doc.instructor : null;
  const instProfile = instObj?.profile || {};
  const instructorName =
    `${instProfile.firstName || ""} ${instProfile.lastName || ""}`.trim() ||
    (Array.isArray(doc.authors) && doc.authors[0]) ||
    instObj?.email ||
    doc.instructor ||
    "Instructor";

  const rawPrice =
    typeof doc.price === "number"
      ? `₹${doc.price.toLocaleString("en-IN")}`
      : doc.price || "₹0";

  const rawLessons = Array.isArray(doc.lessons) ? doc.lessons : [];
  const chapters = rawLessons
    .filter((l) => l && typeof l === "object" && l.heading)
    .map((lesson, idx) => {
      const vids = Array.isArray(lesson.videos) ? lesson.videos : [];
      const chapterDurationSec = vids.reduce(
        (sum, v) => sum + (Number(v.duration) || 0),
        0
      );
      return {
        id: lesson._id || lesson.id || `ch-${idx + 1}`,
        number: String(idx + 1).padStart(2, "0"),
        title: lesson.heading || lesson.title || `Chapter ${idx + 1}`,
        duration: formatDurationSeconds(chapterDurationSec),
        price: lesson.price ?? 0,
        resources: Array.isArray(lesson.resources)
          ? stripModerationResources(lesson.resources).map((r, rIdx) => ({
              id: r.publicId || `${lesson._id || idx}-r-${rIdx}`,
              title: r.title || `Chapter Resource ${rIdx + 1}`,
              type: r.type || "PDF",
              meta: r.meta || "Resource",
              url: r.url || "#",
            }))
          : [],
        lessons: vids.map((v, vIdx) => {
          const mod = extractLessonModeration(v);
          return {
            id: v._id || v.id || `vid-${vIdx + 1}`,
            number: String(vIdx + 1).padStart(2, "0"),
            chapterNumber: String(idx + 1).padStart(2, "0"),
            chapterTitle: lesson.heading || lesson.title || `Chapter ${idx + 1}`,
            title: v.heading || v.title || `Lesson ${vIdx + 1}`,
            description: v.description || "",
            duration: formatVideoDuration(v.duration),
            durationSeconds: Number(v.duration) || 0,
            free: false,
            videoUrl: v.video?.url || v.videoUrl || "",
            approvalStatus: v.approvalStatus || mod.approvalStatus || "pending",
            rejectionReason: v.rejectionReason || mod.rejectionReason || "",
            reviewedAt: v.reviewedAt || null,
            videoMeta: v.video || null,
          };
        }),
      };
    });

  const rawCourseResources = Array.isArray(doc.resources) ? doc.resources : [];
  const resources = stripModerationResources(rawCourseResources).map((r, idx) => ({
    id: r.publicId || `res-${idx}`,
    title: r.title || `Course Resource ${idx + 1}`,
    type: r.type || "PDF",
    meta: r.meta || "Attachment",
    url: r.url || "#",
  }));

  const courseModSummary = extractCourseModerationSummary({
    rawResources: rawCourseResources,
  });
  const computedStats =
    chapters.length > 0 ? computeLessonModerationStats(chapters) : null;

  const avgRatingNum = Number(doc.averageRating) || 0;
  const revCount = Number(doc.ratingsCount) || 0;

  return {
    id: doc._id || doc.id,
    title: doc.heading || doc.title || "Untitled Course",
    description: doc.description || "",
    grade: doc.eduLevel || doc.grade || "All Grades",
    eduCategory: doc.eduCategory || "",
    specialization: doc.specialization || "",
    skillLevel: doc.skillLevel || "All Levels",
    status: doc.approvalStatus || doc.status || "pending",
    rejectionReason: doc.rejectionReason || "",
    courseStatus: doc.status || "draft",
    hasLessonModerationMeta: courseModSummary.hasMeta || chapters.length > 0,
    approvedVideosCount: computedStats
      ? computedStats.approvedCount
      : courseModSummary.hasMeta
        ? courseModSummary.approvedCount
        : Number(doc.approvedVideosCount) || 0,
    pendingVideosCount: computedStats
      ? computedStats.pendingCount
      : courseModSummary.hasMeta
        ? courseModSummary.pendingCount
        : Number(doc.pendingVideosCount) || 0,
    rejectedVideosCount: computedStats
      ? computedStats.rejectedCount
      : courseModSummary.hasMeta
        ? courseModSummary.rejectedCount
        : Number(doc.rejectedVideosCount) || 0,
    instructorId: instObj?._id || instObj?.id || doc.instructorId || null,
    instructor: instructorName,
    instructorEmail: instObj?.email || doc.instructorEmail || "",
    image:
      doc.thumbnail?.url ||
      doc.image ||
      "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&q=80&auto=format&fit=crop",
    videoUrl: doc.introVideo?.url || doc.videoUrl || "",
    price: rawPrice,
    duration:
      typeof doc.totalDuration === "number" && doc.totalDuration > 0
        ? formatDurationSeconds(doc.totalDuration)
        : doc.duration || "Intro Preview",
    lecturesCount: doc.lecturesCount ?? 0,
    uploadedVideosCount: doc.uploadedVideosCount ?? doc.lecturesCount ?? 0,
    rating: avgRatingNum > 0 ? avgRatingNum.toFixed(1) : "0.0",
    reviewsCount: revCount,
    reviews: revCount.toLocaleString("en-IN"),
    enrollments:
      typeof doc.enrolledCount === "number"
        ? doc.enrolledCount
        : (doc.enrollments ?? 0),
    enrolled:
      typeof doc.enrolledCount === "number"
        ? doc.enrolledCount
        : (doc.enrolled ?? 0),
    languages: Array.isArray(doc.languages) ? doc.languages : [],
    whatYouWillLearn: Array.isArray(doc.whatYouWillLearn)
      ? doc.whatYouWillLearn
      : [],
    courseIncludes: Array.isArray(doc.courseIncludes) ? doc.courseIncludes : [],
    prerequisites: Array.isArray(doc.prerequisites) ? doc.prerequisites : [],
    targetAudience: Array.isArray(doc.targetAudience) ? doc.targetAudience : [],
    rawResources: rawCourseResources,
    resources,
    chapters,
    createdAt: doc.createdAt || new Date().toISOString(),
  };
}
