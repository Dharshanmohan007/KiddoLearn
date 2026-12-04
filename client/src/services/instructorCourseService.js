import scienceImg from "../assets/courses/science-explorers.jpg";
import algebraImg from "../assets/courses/board-exam-mastery.jpg";
import seniorImg from "../assets/courses/senior-physics-calculus.jpg";
import arjunAvatar from "../assets/instructors/arjun-mehta.jpg";

const STORAGE_KEY = "kiddo_instructor_courses";
const SEED_FLAG_KEY = "kiddo_instructor_courses_seeded_v1";
const ADMIN_STATUS_OVERRIDES_KEY = "kiddo_admin_course_statuses";

// Session object URLs for locally uploaded <input type="file"> videos & images
const sessionVideoUrls = new Map();

export const getApprovalStatus = (course) => {
  if (course?.approvalStatus) {
    return String(course.approvalStatus).toLowerCase();
  }
  if (!course?.status) return "approved";
  return course.status === "published" ? "approved" : course.status;
};

export const isCourseApproved = (course) =>
  getApprovalStatus(course) === "approved";

export const GRADE_OPTIONS = [
  { label: "Pre-KG - Std 3", minGrade: 0, maxGrade: 3 },
  { label: "Std 1 - 5", minGrade: 1, maxGrade: 5 },
  { label: "Std 3 - 8", minGrade: 3, maxGrade: 8 },
  { label: "Std 4 - 10", minGrade: 4, maxGrade: 10 },
  { label: "Std 6 - 8", minGrade: 6, maxGrade: 8 },
  { label: "Std 6 - 12", minGrade: 6, maxGrade: 12 },
  { label: "Std 9 - 10", minGrade: 9, maxGrade: 10 },
  { label: "Std 11 - 12", minGrade: 11, maxGrade: 12 },
];

export const CATEGORY_OPTIONS = [
  "Mathematics",
  "Science",
  "English",
  "Coding & Logic",
];

export const COVER_PRESETS = [
  { id: "algebra", label: "Mathematics Studio", src: algebraImg },
  { id: "science", label: "Science Lab", src: scienceImg },
  { id: "senior", label: "Classroom & Calculus", src: seniorImg },
  {
    id: "coding",
    label: "Coding & Logic",
    src: "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=640&q=75&auto=format&fit=crop",
  },
];

export const ADMIN_SAMPLE_COURSES = [
  {
    id: "c1",
    grade: "Std 1 – 5",
    rating: "4.8",
    reviews: "12,420",
    title: "Foundational Maths & Mental Arithmetic",
    description:
      "Build strong number sense, fractions, and geometry through interactive visual puzzles and guided practice.",
    instructor: "Priya Nair",
    instructorEmail: "priya.nair@learnix.edu",
    price: "₹499",
    duration: "21h",
    enrollments: 640,
    createdAt: "2026-11-22T10:15:00Z",
    status: "approved",
    eduCategory: "CBSE",
    specialization: "Maths",
    image:
      "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=640&q=75&auto=format&fit=crop",
  },
  {
    id: "c2",
    grade: "Std 6 – 8",
    rating: "4.7",
    reviews: "8,910",
    title: "Science Explorers: Physics & Living World",
    description:
      "Clear concept breakdowns, animated experiments, and chapter-end quizzes aligned to school syllabi.",
    instructor: "Rohan Kulkarni",
    instructorEmail: "rohan.k@learnix.edu",
    price: "₹699",
    duration: "16h",
    enrollments: 420,
    createdAt: "2026-11-24T14:30:00Z",
    status: "pending",
    eduCategory: "ICSE",
    image:
      "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=640&q=75&auto=format&fit=crop",
  },
  {
    id: "c3",
    grade: "Std 9 – 10",
    rating: "4.9",
    reviews: "15,724",
    title: "Board Exam Mastery: Algebra & Trigonometry",
    description:
      "Step-by-step problem solving, timed mock tests, and live doubt sessions for high-scoring board prep.",
    instructor: "Meera Deshmukh",
    instructorEmail: "meera.d@learnix.edu",
    price: "₹899",
    duration: "28h",
    enrollments: 890,
    createdAt: "2026-11-20T09:00:00Z",
    status: "approved",
    eduCategory: "State Board",
    image:
      "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=640&q=75&auto=format&fit=crop",
  },
  {
    id: "c4",
    grade: "Std 11 – 12",
    rating: "4.8",
    reviews: "6,340",
    title: "Senior Secondary Physics & Calculus",
    description:
      "Deep conceptual clarity with visual derivations, solved numericals, and mentor-guided weekly tests.",
    instructor: "Kabir Verma",
    instructorEmail: "kabir.verma@learnix.edu",
    price: "₹1,199",
    duration: "34h",
    enrollments: 315,
    createdAt: "2026-11-25T16:45:00Z",
    status: "pending",
    eduCategory: "CBSE",
    image:
      "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=640&q=75&auto=format&fit=crop",
  },
  {
    id: "c5",
    grade: "Std 4 – 10",
    rating: "4.9",
    reviews: "9,510",
    title: "English Grammar, Reading & Writing Studio",
    description:
      "Master comprehension, essay writing, and confident communication with structured weekly feedback.",
    instructor: "Ananya Iyer",
    instructorEmail: "ananya.iyer@learnix.edu",
    price: "₹599",
    duration: "18h",
    enrollments: 510,
    createdAt: "2026-11-18T11:20:00Z",
    status: "approved",
    eduCategory: "ICSE",
    image:
      "https://images.unsplash.com/photo-1513258496099-48168024aec0?w=640&q=75&auto=format&fit=crop",
  },
  {
    id: "c6",
    grade: "Std 6 – 12",
    rating: "4.8",
    reviews: "7,180",
    title: "Young Coders: Logic, Web & Python",
    description:
      "Hands-on coding projects designed for school students to learn programming fundamentals from scratch.",
    instructor: "Dharshan P M",
    instructorEmail: "dharshan.pm@sece.ac.in",
    price: "₹799",
    duration: "24h",
    enrollments: 190,
    createdAt: "2026-11-26T08:10:00Z",
    status: "rejected",
    eduCategory: "State Board",
    image:
      "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=640&q=75&auto=format&fit=crop",
  },
];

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
    return true;
  } catch {
    return false;
  }
};

const buildInstructorInfo = (user) => {
  const profile = user?.profile || {};
  const fullName =
    `${profile.firstName || ""} ${profile.lastName || ""}`.trim() ||
    "Educator";
  return {
    name: fullName,
    designation: profile.subjectSpecialization || "KiddoLearn Educator",
    avatar: profile.avatar || arjunAvatar,
    experience:
      profile.experienceYears !== undefined
        ? `${profile.experienceYears}+ years of teaching experience`
        : "Certified KiddoLearn Educator",
    bio:
      profile.bio ||
      "Passionate educator crafting clear, engaging video lessons and structured problem-solving modules for students.",
  };
};

const buildSeededCourses = (user) => {
  const instructor = buildInstructorInfo(user);

  return [
    {
      id: "inst-algebra-trigonometry",
      gradeLabel: "Std 9 - 10",
      minGrade: 9,
      maxGrade: 10,
      category: "Mathematics",
      level: "Board Prep Intensive",
      duration: "14h 20m",
      image: algebraImg,
      rating: 4.9,
      reviewCount: 1840,
      enrolledCount: 4250,
      status: "published",
      createdAt: "2026-11-18T09:00:00.000Z",
      title: "Board Exam Mastery: Algebra & Trigonometry",
      description:
        "Step-by-step problem solving, recorded derivations, and timed mock walkthroughs for board success.",
      overview:
        "Structured video series helping Class 9 and 10 learners master quadratic equations, trigonometric identities, and board-style numerical proofs with clarity.",
      fee: 899,
      originalFee: 1799,
      instructor,
      highlights: [
        "Worked previous 10-year board exam derivations",
        "Visual trigonometric ratio & identity cheat sheets",
        "Chapter-wise timed practice sets with solutions",
      ],
      curriculum: [
        {
          title: "Module 1: Quadratic Equations & Progressions",
          duration: "6h 40m",
          lessons: [
            {
              id: "inst-at-1",
              title: "Factorization & Discriminant Visual Guide",
              duration: "18m 30s",
              videoName: "quadratic-discriminant.mp4",
              fileSize: "42 MB",
            },
            {
              id: "inst-at-2",
              title: "Arithmetic Progressions Board Numericals",
              duration: "24m 15s",
              videoName: "ap-numericals.mp4",
              fileSize: "56 MB",
            },
          ],
        },
        {
          title: "Module 2: Trigonometry Applications",
          duration: "7h 40m",
          lessons: [
            {
              id: "inst-at-3",
              title: "Identities & Proof Strategies",
              duration: "21m 10s",
              videoName: "trig-identities.mp4",
              fileSize: "48 MB",
            },
            {
              id: "inst-at-4",
              title: "Heights & Distances Real Scenarios",
              duration: "19m 45s",
              videoName: "heights-distances.mp4",
              fileSize: "44 MB",
            },
          ],
        },
      ],
    },
    {
      id: "inst-science-explorers",
      gradeLabel: "Std 6 - 8",
      minGrade: 6,
      maxGrade: 8,
      category: "Science",
      level: "Middle School Core",
      duration: "11h 45m",
      image: scienceImg,
      rating: 4.8,
      reviewCount: 1320,
      enrolledCount: 3180,
      status: "published",
      createdAt: "2026-11-20T11:30:00.000Z",
      title: "Science Explorers: Physics & Living World",
      description:
        "Clear concept breakdowns, recorded lab demonstrations, and syllabus-aligned chapter reviews.",
      overview:
        "Hands-on middle school science videos covering optics, electric circuits, chemical indicators, and cellular life systems with visual experiments.",
      fee: 699,
      originalFee: 1299,
      instructor,
      highlights: [
        "Recorded lab experiments for light, magnets, and circuits",
        "Illustrated biology & ecosystem revision modules",
        "Quick pre-exam concept summaries",
      ],
      curriculum: [
        {
          title: "Module 1: Force, Motion & Light",
          duration: "6h 10m",
          lessons: [
            {
              id: "inst-se-1",
              title: "Reflection & Refraction Ray Lab",
              duration: "16m 20s",
              videoName: "optics-ray-lab.mp4",
              fileSize: "38 MB",
            },
            {
              id: "inst-se-2",
              title: "Simple Circuits & Conductors Demo",
              duration: "14m 50s",
              videoName: "simple-circuits.mp4",
              fileSize: "34 MB",
            },
          ],
        },
        {
          title: "Module 2: Living Systems",
          duration: "5h 35m",
          lessons: [
            {
              id: "inst-se-3",
              title: "Photosynthesis & Plant Nutrition",
              duration: "17m 40s",
              videoName: "plant-nutrition.mp4",
              fileSize: "41 MB",
            },
          ],
        },
      ],
    },
    {
      id: "inst-senior-calculus",
      gradeLabel: "Std 11 - 12",
      minGrade: 11,
      maxGrade: 12,
      category: "Science",
      level: "Senior Secondary",
      duration: "18h 10m",
      image: seniorImg,
      rating: 4.9,
      reviewCount: 980,
      enrolledCount: 2490,
      status: "published",
      createdAt: "2026-11-22T14:15:00.000Z",
      title: "Senior Secondary Physics & Calculus",
      description:
        "Visual derivations, solved numerical problems, and weekly calculus integration workshops.",
      overview:
        "Comprehensive senior secondary video lectures uniting differential & integral calculus with kinematics, free-body dynamics, and electromagnetism.",
      fee: 1199,
      originalFee: 2499,
      instructor,
      highlights: [
        "First-principles derivations with step-by-step graphs",
        "Multi-concept JEE & board numerical walkthroughs",
        "Downloadable formula & derivation notes",
      ],
      curriculum: [
        {
          title: "Module 1: Kinematics & Derivatives",
          duration: "9h 05m",
          lessons: [
            {
              id: "inst-sc-1",
              title: "Motion Graphs via Differential Calculus",
              duration: "26m 10s",
              videoName: "motion-graphs.mp4",
              fileSize: "62 MB",
            },
            {
              id: "inst-sc-2",
              title: "Laws of Motion Free-Body Analysis",
              duration: "29m 00s",
              videoName: "laws-of-motion.mp4",
              fileSize: "68 MB",
            },
          ],
        },
        {
          title: "Module 2: Integration & Electromagnetism",
          duration: "9h 05m",
          lessons: [
            {
              id: "inst-sc-3",
              title: "Definite Integrals & Area Under Curves",
              duration: "23m 45s",
              videoName: "definite-integrals.mp4",
              fileSize: "54 MB",
            },
          ],
        },
      ],
    },
    {
      id: "inst-young-coders",
      gradeLabel: "Std 6 - 12",
      minGrade: 6,
      maxGrade: 12,
      category: "Coding & Logic",
      level: "Beginner to Intermediate",
      duration: "13h 30m",
      image:
        "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=640&q=75&auto=format&fit=crop",
      rating: 4.8,
      reviewCount: 1150,
      enrolledCount: 2940,
      status: "published",
      createdAt: "2026-11-25T10:00:00.000Z",
      title: "Young Coders: Logic, Web & Python",
      description:
        "Project-based coding videos teaching HTML, CSS, and Python fundamentals from scratch.",
      overview:
        "Learn programming visually by building responsive student web pages and Python mini-games step by step.",
      fee: 799,
      originalFee: 1599,
      instructor,
      highlights: [
        "Hands-on HTML5 & modern CSS layout projects",
        "Python loops, functions, and mini-game builds",
        "Beginner-friendly debugging walkthroughs",
      ],
      curriculum: [
        {
          title: "Module 1: Web Foundations",
          duration: "6h 15m",
          lessons: [
            {
              id: "inst-yc-1",
              title: "HTML Structure & Semantic Tags",
              duration: "20m 15s",
              videoName: "html-semantic.mp4",
              fileSize: "45 MB",
            },
            {
              id: "inst-yc-2",
              title: "Responsive Cards with CSS Grid",
              duration: "22m 40s",
              videoName: "css-grid-cards.mp4",
              fileSize: "51 MB",
            },
          ],
        },
        {
          title: "Module 2: Python Core",
          duration: "7h 15m",
          lessons: [
            {
              id: "inst-yc-3",
              title: "Loops, Lists & Quiz Logic in Python",
              duration: "25m 00s",
              videoName: "python-loops-quiz.mp4",
              fileSize: "58 MB",
            },
          ],
        },
      ],
    },
  ];
};

const normalizeCourse = (course, user) => {
  const curriculum = Array.isArray(course.curriculum) ? course.curriculum : [];
  const lessonsCount = curriculum.reduce(
    (sum, mod) => sum + (mod.lessons?.length || 0),
    0
  );
  return {
    ...course,
    lessonsCount,
    instructor: course.instructor || buildInstructorInfo(user),
    status: course.status || "approved",
    rating: Number(course.rating) || 4.8,
    reviewCount: Number(course.reviewCount) || 0,
    enrolledCount: Number(course.enrolledCount) || 0,
  };
};

export const getInstructorCourses = (user = null) => {
  const seeded = localStorage.getItem(SEED_FLAG_KEY);
  let stored = readJson(STORAGE_KEY, null);

  if (!seeded || !Array.isArray(stored)) {
    stored = buildSeededCourses(user);
    writeJson(STORAGE_KEY, stored);
    localStorage.setItem(SEED_FLAG_KEY, "1");
  }

  return stored.map((course) => normalizeCourse(course, user));
};

export const getPublishedInstructorCourses = (user = null) =>
  getInstructorCourses(user).filter((course) => isCourseApproved(course));

export const getInstructorCourseById = (courseId, user = null) =>
  getInstructorCourses(user).find((course) => course.id === courseId) || null;

export const getInstructorCourseLessons = (course) =>
  (course?.curriculum || []).flatMap((mod) =>
    (mod.lessons || []).map((lesson) => ({
      ...lesson,
      moduleTitle: mod.title,
    }))
  );

export const saveInstructorCourse = (courseInput, user = null) => {
  const current = getInstructorCourses(user);
  const gradeMeta =
    GRADE_OPTIONS.find((g) => g.label === courseInput.gradeLabel) || {
      minGrade: 1,
      maxGrade: 12,
    };

  const id =
    courseInput.id ||
    `inst-${courseInput.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")}-${Date.now().toString(36)}`;

  const existing = current.find((c) => c.id === id);

  const normalized = normalizeCourse(
    {
      ...existing,
      ...courseInput,
      id,
      minGrade: gradeMeta.minGrade,
      maxGrade: gradeMeta.maxGrade,
      instructor: buildInstructorInfo(user),
      createdAt: existing?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    user
  );

  const next = existing
    ? current.map((c) => (c.id === id ? normalized : c))
    : [normalized, ...current];

  writeJson(STORAGE_KEY, next);
  return { course: normalized, courses: next };
};

const inferCategory = (heading = "", user = null) => {
  const lower = heading.toLowerCase();
  if (/math|algebra|calc|trig|geom/.test(lower)) return "Mathematics";
  if (/science|phys|chem|bio/.test(lower)) return "Science";
  if (/english|grammar|writing|read/.test(lower)) return "English";
  if (/code|coding|python|web|blender|3d|design|logic/.test(lower)) {
    return "Coding & Logic";
  }
  const spec = user?.profile?.subjectSpecialization;
  return CATEGORY_OPTIONS.includes(spec) ? spec : "Coding & Logic";
};

export const createCourseFromModal = async (
  modalData,
  { status = "pending", user = null } = {}
) => {
  const existing = modalData.id
    ? getInstructorCourseById(modalData.id, user)
    : null;
  const title = (modalData.heading || "").trim();
  const id =
    existing?.id ||
    `inst-${title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")}-${Date.now().toString(36)}`;

  let image = modalData.thumbnailPreview || existing?.image || COVER_PRESETS[0].src;
  if (typeof File !== "undefined" && modalData.thumbnail instanceof File) {
    const dataUrl = await readImageFilePreview(modalData.thumbnail);
    if (dataUrl) image = dataUrl;
  }

  let introVideoMeta = existing?.introVideo || null;
  if (typeof File !== "undefined" && modalData.introVideo instanceof File) {
    const vidMeta = await extractVideoMetadata(modalData.introVideo);
    const introId = `intro-${id}`;
    if (vidMeta.objectUrl) {
      registerSessionVideoUrl(introId, vidMeta.objectUrl);
    }
    introVideoMeta = {
      id: introId,
      name: modalData.introVideo.name,
      size: modalData.introVideo.size,
      sizeLabel: vidMeta.fileSize || formatFileSize(modalData.introVideo.size),
      duration: vidMeta.duration,
    };
  } else if (modalData.introVideo && typeof modalData.introVideo === "object") {
    introVideoMeta = modalData.introVideo;
  } else if (modalData.introVideo === null) {
    introVideoMeta = null;
  }

  const serializedFiles = (modalData.resources?.files || []).map((file) => {
    if (typeof File !== "undefined" && file instanceof File) {
      return {
        name: file.name,
        size: file.size,
        sizeLabel: formatFileSize(file.size),
        type: file.type,
      };
    }
    return file;
  });

  const authors = Array.isArray(modalData.authors) ? modalData.authors : [];
  const instructorInfo = buildInstructorInfo(user);
  if (authors.length > 0) {
    instructorInfo.name = authors[0];
  }

  const level = modalData.level || existing?.level || "UG";
  const result = saveInstructorCourse(
    {
      ...existing,
      id,
      title,
      description: modalData.subHeading || existing?.description || "",
      overview: modalData.subHeading || existing?.overview || "",
      authors,
      languages: Array.isArray(modalData.languages) ? modalData.languages : [],
      level,
      gradeLabel: level,
      category: existing?.category || inferCategory(title, user),
      duration: introVideoMeta?.duration || existing?.duration || "Self-paced",
      fee:
        modalData.price !== undefined && modalData.price !== ""
          ? Math.max(0, Number(modalData.price) || 0)
          : (modalData.fee !== undefined && modalData.fee !== ""
              ? Math.max(0, Number(modalData.fee) || 0)
              : (existing?.fee ?? 699)),
      originalFee: existing?.originalFee ?? 1299,
      image,
      introVideo: introVideoMeta,
      highlights: modalData.whatYouWillLearn || [],
      whatYouWillLearn: modalData.whatYouWillLearn || [],
      courseIncludes: modalData.courseIncludes || [],
      prerequisites: modalData.prerequisites || [],
      whoThisCourseIsFor: modalData.whoThisCourseIsFor || [],
      resources: {
        files: serializedFiles,
        youtubeLinks: modalData.resources?.youtubeLinks || [],
        webLinks: modalData.resources?.webLinks || [],
      },
      curriculum: existing?.curriculum || [],
      instructor: instructorInfo,
      status,
      submittedAt:
        status === "pending"
          ? new Date().toISOString()
          : existing?.submittedAt,
    },
    user
  );

  // Preserve custom instructor name if authors[0] was specified
  if (authors.length > 0) {
    const updatedList = result.courses.map((c) =>
      c.id === id ? { ...c, instructor: { ...c.instructor, name: authors[0] } } : c
    );
    writeJson(STORAGE_KEY, updatedList);
    const updatedCourse = updatedList.find((c) => c.id === id);
    return { course: updatedCourse, courses: updatedList };
  }

  return result;
};

export const submitInstructorCourseForApproval = (courseId, user = null) => {
  const current = getInstructorCourses(user);
  const next = current.map((c) =>
    c.id === courseId
      ? {
          ...c,
          status: "pending",
          submittedAt: new Date().toISOString(),
        }
      : c
  );
  writeJson(STORAGE_KEY, next);
  return next;
};

export const addLessonVideoToCourse = (
  courseId,
  moduleTitle,
  lessonInput,
  user = null
) => {
  const current = getInstructorCourses(user);
  const target = current.find((c) => c.id === courseId);
  if (!target) return null;
  if (!isCourseApproved(target)) {
    return { blocked: true, course: target, courses: current };
  }

  const cleanModuleTitle = (moduleTitle || "Module 1: Video Lessons").trim();
  const lessonId =
    lessonInput.id ||
    `vid-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

  if (lessonInput.objectUrl) {
    sessionVideoUrls.set(lessonId, lessonInput.objectUrl);
  }

  const newLesson = {
    id: lessonId,
    title: lessonInput.title.trim(),
    duration: lessonInput.duration || "10m 00s",
    videoName: lessonInput.videoName || "",
    fileSize: lessonInput.fileSize || "",
    videoUrl: lessonInput.videoUrl || "",
    uploadedAt: new Date().toISOString(),
  };

  const existingModules = [...(target.curriculum || [])];
  const modIndex = existingModules.findIndex(
    (m) => m.title.toLowerCase() === cleanModuleTitle.toLowerCase()
  );

  if (modIndex >= 0) {
    existingModules[modIndex] = {
      ...existingModules[modIndex],
      lessons: [...(existingModules[modIndex].lessons || []), newLesson],
    };
  } else {
    existingModules.push({
      title: cleanModuleTitle,
      duration: newLesson.duration,
      lessons: [newLesson],
    });
  }

  return saveInstructorCourse(
    {
      ...target,
      curriculum: existingModules,
    },
    user
  );
};

export const toggleInstructorCourseStatus = (courseId, user = null) => {
  const current = getInstructorCourses(user);
  const next = current.map((c) =>
    c.id === courseId
      ? { ...c, status: c.status === "draft" ? "published" : "draft" }
      : c
  );
  writeJson(STORAGE_KEY, next);
  return next;
};

export const deleteInstructorCourse = (courseId, user = null) => {
  const current = getInstructorCourses(user);
  const next = current.filter((c) => c.id !== courseId);
  writeJson(STORAGE_KEY, next);
  return next;
};

export const removeLessonVideoFromCourse = (courseId, lessonId, user = null) => {
  const current = getInstructorCourses(user);
  const target = current.find((c) => c.id === courseId);
  if (!target) return null;

  const nextCurriculum = (target.curriculum || [])
    .map((mod) => ({
      ...mod,
      lessons: (mod.lessons || []).filter((l) => l.id !== lessonId),
    }))
    .filter((mod) => (mod.lessons || []).length > 0);

  return saveInstructorCourse(
    { ...target, curriculum: nextCurriculum },
    user
  );
};

export const getAdminCourses = (
  sampleCourses = ADMIN_SAMPLE_COURSES,
  user = null
) => {
  const overrides = readJson(ADMIN_STATUS_OVERRIDES_KEY, {});
  const instructorCourses = getInstructorCourses(user)
    .filter((c) => c.status !== "draft")
    .map((c) => ({
      id: c.id,
      grade: c.gradeLabel || c.level || "UG",
      rating: Number(c.rating || 4.8).toFixed(1),
      reviews: (Number(c.reviewCount) || 0).toLocaleString("en-IN"),
      title: c.title,
      description: c.description,
      instructor:
        c.authors?.length > 0
          ? c.authors.join(", ")
          : c.instructor?.name || "Instructor",
      instructorEmail: user?.email || "instructor@learnix.edu",
      price: `₹${Number(c.fee || 699).toLocaleString("en-IN")}`,
      duration: c.duration || "Self-paced",
      enrollments: Number(c.enrolledCount) || 0,
      createdAt: c.submittedAt || c.createdAt || new Date().toISOString(),
      status: getApprovalStatus(c),
      eduCategory: c.level || c.category || "Course",
      image: c.image,
      isInstructorSubmission: true,
      authors: c.authors || [],
      languages: c.languages || [],
      level: c.level || "",
      introVideo: c.introVideo || null,
      whatYouWillLearn: c.whatYouWillLearn || c.highlights || [],
      courseIncludes: c.courseIncludes || [],
      prerequisites: c.prerequisites || [],
      whoThisCourseIsFor: c.whoThisCourseIsFor || [],
      resources: c.resources || null,
      curriculum: c.curriculum || [],
    }));

  const normalizedSamples = sampleCourses.map((c) => ({
    ...c,
    status: overrides[c.id] || c.status,
  }));

  // Show instructor pending submissions first, then remaining instructor + sample courses
  const pendingInstructor = instructorCourses.filter((c) => c.status === "pending");
  const otherInstructor = instructorCourses.filter((c) => c.status !== "pending");
  return [...pendingInstructor, ...normalizedSamples, ...otherInstructor];
};

export const getAdminCourseById = (
  courseId,
  sampleCourses = ADMIN_SAMPLE_COURSES,
  user = null
) =>
  getAdminCourses(sampleCourses, user).find(
    (c) => String(c.id) === String(courseId)
  ) || null;

export const updateAdminCourseStatus = (
  courseId,
  nextStatus,
  sampleCourses = ADMIN_SAMPLE_COURSES,
  user = null
) => {
  const current = getInstructorCourses(user);
  const existsInInstructor = current.some(
    (c) => String(c.id) === String(courseId)
  );

  if (existsInInstructor) {
    const next = current.map((c) =>
      String(c.id) === String(courseId)
        ? {
            ...c,
            status: nextStatus,
            reviewedAt: new Date().toISOString(),
          }
        : c
    );
    writeJson(STORAGE_KEY, next);
  } else {
    const overrides = readJson(ADMIN_STATUS_OVERRIDES_KEY, {});
    writeJson(ADMIN_STATUS_OVERRIDES_KEY, {
      ...overrides,
      [courseId]: nextStatus,
    });
  }

  return getAdminCourses(sampleCourses, user);
};

export const registerSessionVideoUrl = (lessonId, objectUrl) => {
  if (lessonId && objectUrl) {
    sessionVideoUrls.set(lessonId, objectUrl);
  }
};

export const getLessonVideoUrl = (lesson) => {
  if (!lesson) return "";
  return sessionVideoUrls.get(lesson.id) || lesson.videoUrl || "";
};

export const formatFileSize = (bytes) => {
  if (!Number.isFinite(bytes) || bytes <= 0) return "";
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.round(bytes / 1024)} KB`;
};

export const extractVideoMetadata = (file) =>
  new Promise((resolve) => {
    if (!file) {
      resolve({ duration: "10m 00s", objectUrl: "", fileSize: "" });
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const fileSize = formatFileSize(file.size);
    const video = document.createElement("video");
    video.preload = "metadata";

    const finish = (seconds) => {
      video.removeAttribute("src");
      video.load();
      if (!Number.isFinite(seconds) || seconds <= 0) {
        resolve({ duration: "10m 00s", objectUrl, fileSize });
        return;
      }
      const totalSecs = Math.round(seconds);
      const hrs = Math.floor(totalSecs / 3600);
      const mins = Math.floor((totalSecs % 3600) / 60);
      const secs = totalSecs % 60;
      const formatted =
        hrs > 0
          ? `${hrs}h ${mins}m`
          : mins > 0
          ? `${mins}m ${String(secs).padStart(2, "0")}s`
          : `${secs}s`;
      resolve({ duration: formatted, objectUrl, fileSize });
    };

    video.onloadedmetadata = () => finish(video.duration);
    video.onerror = () => finish(0);
    video.src = objectUrl;
  });

export const readImageFilePreview = (file) =>
  new Promise((resolve) => {
    if (!file) {
      resolve("");
      return;
    }
    if (file.size > 1.5 * 1024 * 1024) {
      resolve(URL.createObjectURL(file));
      return;
    }
    const reader = new FileReader();
    reader.onload = () =>
      resolve(typeof reader.result === "string" ? reader.result : "");
    reader.onerror = () => resolve(URL.createObjectURL(file));
    reader.readAsDataURL(file);
  });
