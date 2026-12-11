import { resolvePlaybackUrl } from "../services/lessonVideoService";
import { stripModerationResources } from "./lessonModerationHelpers";

const DEFAULT_LEARNING_OUTCOMES = [
  "Master core concepts with structured visual lessons",
  "Solve chapter-wise practice exercises with hints",
  "Build exam speed through timed mock assessments",
  "Track topic mastery with weekly progress insights",
];

const DEFAULT_COURSE_INCLUDES = [
  "HD video lessons & chapter quizzes",
  "Downloadable worksheets & notes",
  "Full-course or single-chapter access",
  "Completion certificate included",
];

const DEFAULT_PREREQUISITES = [
  "Basic grade-level reading skills",
  "No prior topic knowledge needed",
  "Notebook & pen for practice",
];

const DEFAULT_WHO_THIS_IS_FOR = [
  "Students building core fundamentals",
  "Learners preparing for chapter tests",
  "Kids who prefer visual explanations",
];

export const DEFAULT_COURSE_RESOURCES = [
  {
    id: "cr1",
    title: "Complete Course Syllabus & Study Guide",
    type: "PDF",
    meta: "2.4 MB",
    url: "#syllabus-pdf",
  },
  {
    id: "cr2",
    title: "Practice Workbook & Answer Key",
    type: "PDF",
    meta: "4.1 MB",
    url: "#workbook-pdf",
  },
  {
    id: "cr3",
    title: "Interactive Tool & Software Install Guide",
    type: "LINK",
    meta: "External Link",
    url: "#install-guide",
  },
];

const DEFAULT_CHAPTER_PRICES = [199, 249, 199, 179, 229];

export const SAMPLE_CHAPTERS = [
  {
    id: "ch1",
    number: "01",
    title: "Introduction & Core Foundations",
    duration: "32m 30s",
    price: 199,
    lessons: [
      {
        id: "l1",
        number: "01",
        title: "Welcome to the Course & Syllabus Roadmap",
        duration: "04:20",
        free: true,
      },
      {
        id: "l2",
        number: "02",
        title: "Understanding Key Concepts & Visual Models",
        duration: "12:30",
        free: false,
      },
      {
        id: "l3",
        number: "03",
        title: "Guided Practice Worksheet Walkthrough",
        duration: "15:40",
        free: false,
      },
    ],
  },
  {
    id: "ch2",
    number: "02",
    title: "Concept Building & Problem Solving",
    duration: "2h 42m",
    price: 249,
    lessons: [
      {
        id: "l4",
        number: "01",
        title: "Step-by-Step Method Breakdown",
        duration: "24:10",
        free: true,
      },
      {
        id: "l5",
        number: "02",
        title: "Common Mistakes & Quick Shortcuts",
        duration: "38:00",
        free: false,
      },
      {
        id: "l6",
        number: "03",
        title: "Interactive Quiz & Doubt Review",
        duration: "44:50",
        free: false,
      },
    ],
  },
  {
    id: "ch3",
    number: "03",
    title: "Applied Exercises & Chapter Tests",
    duration: "2h 18m",
    price: 199,
    lessons: [
      {
        id: "l7",
        number: "01",
        title: "Real-World Application Problems",
        duration: "31:15",
        free: false,
      },
      {
        id: "l8",
        number: "02",
        title: "Timed Practice Set 1",
        duration: "42:00",
        free: false,
      },
    ],
  },
  {
    id: "ch4",
    number: "04",
    title: "Exam Readiness & Final Revision",
    duration: "2h 35m",
    price: 179,
    lessons: [
      {
        id: "l9",
        number: "01",
        title: "Full-Length Mock Assessment",
        duration: "50:00",
        free: false,
      },
      {
        id: "l10",
        number: "02",
        title: "Final Summary & Key Formulas",
        duration: "35:00",
        free: false,
      },
    ],
  },
];

/**
 * Normalizes resources whether provided as an Admin array or CreateCourseModal
 * object ({ files, youtubeLinks, webLinks }).
 */
export function normalizeCourseResources(rawResources, useFallback = true) {
  if (Array.isArray(rawResources)) {
    const cleanResources = stripModerationResources(rawResources);
    if (cleanResources.length > 0) {
      return cleanResources.map((item, idx) => {
        const resolvedUrl = resolvePlaybackUrl(item?.url || "#", item?.provider);
        if (item?.title && item?.type) {
          return {
            ...item,
            id: item._id || item.id || `res-${idx}`,
            url: resolvedUrl,
          };
        }
        const url = resolvedUrl || "#";
        const fileName =
          item?.originalName ||
          item?.name ||
          (item?.publicId ? String(item.publicId).split("/").pop() : "") ||
          (url !== "#" ? url.split("/").pop()?.split("?")[0] : "") ||
          `Resource ${idx + 1}`;
        const lower = `${url} ${fileName}`.toLowerCase();
        const isPdf = lower.includes(".pdf");
        const isLink =
          url.startsWith("http") &&
          !item?.provider &&
          !url.includes("/uploads/") &&
          !isPdf &&
          !lower.match(/\.(doc|docx|ppt|pptx|zip|rar|xls|xlsx|csv|txt)(\?|$)/);

        return {
          id: item?._id || item?.id || `res-${idx}`,
          title: fileName,
          type: isLink ? "LINK" : isPdf ? "PDF" : "FILE",
          meta: item?.meta || (isLink ? "External Link" : "Downloadable"),
          url,
        };
      });
    }
    if (!useFallback) return [];
  }
  if (rawResources && typeof rawResources === "object" && !Array.isArray(rawResources)) {
    const list = [];
    (rawResources.files || []).forEach((file, idx) => {
      list.push({
        id: `rf-${idx}`,
        title: file.name || `Resource File ${idx + 1}`,
        type: "FILE",
        meta: file.sizeLabel || "Document",
        url: file.url || "#",
      });
    });
    (rawResources.youtubeLinks || []).forEach((url, idx) => {
      list.push({
        id: `ry-${idx}`,
        title: `YouTube Resource ${idx + 1}`,
        type: "LINK",
        meta: url,
        url,
      });
    });
    (rawResources.webLinks || []).forEach((url, idx) => {
      list.push({
        id: `rw-${idx}`,
        title: `Web Reference ${idx + 1}`,
        type: "LINK",
        meta: url,
        url,
      });
    });
    if (list.length > 0) return list;
  }
  return useFallback ? DEFAULT_COURSE_RESOURCES : [];
}

/**
 * Normalizes a course's curriculum into chapter/lesson objects with explicit
 * pricing and padded indices.
 */
export function normalizeCourseChapters(course) {
  const isBackendCourse = Boolean(
    course?.isApiCourse || /^[a-f\d]{24}$/i.test(String(course?._id || course?.id || ""))
  );
  if (isBackendCourse) {
    if (Array.isArray(course?.chapters)) return course.chapters;
    if (Array.isArray(course?.curriculum)) return course.curriculum;
    return [];
  }

  const source =
    Array.isArray(course?.curriculum) && course.curriculum.length > 0
      ? course.curriculum
      : null;

  if (!source) {
    return Array.isArray(course?.chapters) && course.chapters.length > 0
      ? course.chapters
      : SAMPLE_CHAPTERS;
  }

  const baseFee = Number(course?.fee) || 0;
  const fallbackUnitPrice =
    baseFee > 0
      ? Math.max(99, Math.round(baseFee / Math.max(1, source.length) / 10) * 10 - 1)
      : 199;

  return source.map((mod, idx) => {
    const rawPrice = mod.price;
    const price =
      rawPrice !== undefined && rawPrice !== null && rawPrice !== ""
        ? Number(rawPrice)
        : DEFAULT_CHAPTER_PRICES[idx % DEFAULT_CHAPTER_PRICES.length] ||
          fallbackUnitPrice;

    const lessons = (mod.lessons || []).map((lesson, lIdx) => ({
      ...lesson,
      id: lesson.id || `ch${idx + 1}-l${lIdx + 1}`,
      number: lesson.number || String(lIdx + 1).padStart(2, "0"),
      title: lesson.title || `Lesson ${lIdx + 1}`,
      duration: lesson.duration || "15m 00s",
      free: lesson.free !== undefined ? Boolean(lesson.free) : idx === 0 && lIdx === 0,
    }));

    return {
      id: mod.id || `ch-${idx + 1}`,
      number: mod.number || String(idx + 1).padStart(2, "0"),
      title: mod.title || `Chapter ${idx + 1}`,
      duration: mod.duration || `${Math.max(1, lessons.length) * 20}m`,
      price: Number.isFinite(price) ? price : 199,
      resources: mod.resources || [],
      lessons,
    };
  });
}

/**
 * Produces a unified display object consumed by CourseDetailsSidebarCard and
 * CourseCurriculumSection across Admin, Instructor, and User detail views.
 */
export function normalizeCourseForDetails(course) {
  if (!course) return null;
  const isApiCourse = Boolean(
    course.isApiCourse || /^[a-f\d]{24}$/i.test(String(course._id || course.id || ""))
  );

  const instructorName =
    typeof course.instructor === "string"
      ? course.instructor
      : Array.isArray(course.authors) && course.authors.length > 0
        ? course.authors.join(", ")
        : course.instructor?.name || "Learnix Educator";

  const feeNum = Number(course.fee);
  const rawPriceNum = Number(course.price);
  const hasFormattedPriceString =
    typeof course.price === "string" &&
    course.price.trim() !== "" &&
    !/^\d+(\.\d+)?$/.test(course.price.trim());

  let priceText;
  if (hasFormattedPriceString) {
    priceText = course.price.trim();
  } else {
    const resolvedNumericPrice =
      course.price !== undefined &&
      course.price !== null &&
      course.price !== "" &&
      Number.isFinite(rawPriceNum)
        ? rawPriceNum
        : Number.isFinite(feeNum)
          ? feeNum
          : null;

    if (resolvedNumericPrice !== null) {
      priceText =
        resolvedNumericPrice > 0
          ? `₹${resolvedNumericPrice.toLocaleString("en-IN")}`
          : "Free";
    } else {
      priceText = isApiCourse ? "Chapter-wise" : "₹499";
    }
  }

  const reviewsCount = Number(
    course.reviewsCount ?? course.reviewCount ?? (isApiCourse ? 0 : 1240)
  );
  const enrolledCount = Number(course.enrolled ?? course.enrolledCount ?? 0);

  const learningOutcomes =
    Array.isArray(course.whatYouWillLearn) && course.whatYouWillLearn.length > 0
      ? course.whatYouWillLearn
      : Array.isArray(course.highlights) && course.highlights.length > 0
        ? course.highlights
        : isApiCourse
          ? []
          : DEFAULT_LEARNING_OUTCOMES;

  const courseIncludes =
    Array.isArray(course.courseIncludes) && course.courseIncludes.length > 0
      ? course.courseIncludes
      : isApiCourse
        ? []
        : DEFAULT_COURSE_INCLUDES;

  const prerequisites =
    Array.isArray(course.prerequisites) && course.prerequisites.length > 0
      ? course.prerequisites
      : isApiCourse
        ? []
        : DEFAULT_PREREQUISITES;

  const whoThisIsFor =
    Array.isArray(course.targetAudience) && course.targetAudience.length > 0
      ? course.targetAudience
      : Array.isArray(course.whoThisCourseIsFor) &&
          course.whoThisCourseIsFor.length > 0
        ? course.whoThisCourseIsFor
        : isApiCourse
          ? []
          : DEFAULT_WHO_THIS_IS_FOR;

  const normalizedStatus =
    course.approvalStatus ||
    (course.status === "published" ? "approved" : course.status);

  return {
    ...course,
    title: course.title || course.heading || "Untitled Course",
    status: normalizedStatus,
    grade: course.eduLevel || course.grade || course.gradeLabel || course.level || "",
    eduCategory: course.eduCategory || course.category || "",
    price: priceText,
    instructorName,
    ratingText:
      typeof course.rating === "number"
        ? course.rating.toFixed(1)
        : course.rating || (isApiCourse ? "0.0" : "4.8"),
    reviewsCount,
    reviewsLabel: course.reviews || reviewsCount.toLocaleString("en-IN"),
    enrolledCount,
    createdAt: course.createdAt || null,
    learningOutcomes,
    courseIncludes,
    prerequisites,
    whoThisIsFor,
    resourcesList: normalizeCourseResources(course.resources, !isApiCourse),
    chapters: normalizeCourseChapters(course),
  };
}
