const SPLIT_TXNS_STORAGE_KEY = "kiddo_split_transactions_v1";
const TXNS_SEED_FLAG_KEY = "kiddo_split_transactions_seeded_v1";

const DEFAULT_INSTRUCTOR_NAME = "Dharshan P M";
const DEFAULT_ORG_LABEL = "Quantum Plus";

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

export const computeSplitAmounts = (amount) => {
  const totalPaid = Math.max(0, Math.round(Number(amount) || 0));
  const instructorSplit = Math.round(totalPaid * 0.8);
  const platformSplit = totalPaid - instructorSplit;
  return { totalPaid, instructorSplit, platformSplit };
};

const buildRandomHex = (length) => {
  const chars = "0123456789abcdef";
  let result = "";
  for (let i = 0; i < length; i += 1) {
    result += chars[Math.floor(Math.random() * chars.length)];
  }
  return result;
};

const getInstructorIdentity = (user) => {
  const profile = user?.profile || {};
  const fullName =
    `${profile.firstName || ""} ${profile.lastName || ""}`.trim() ||
    user?.name ||
    DEFAULT_INSTRUCTOR_NAME;

  return {
    name: fullName,
    org: profile.subjectSpecialization || DEFAULT_ORG_LABEL,
    email: user?.email || "",
  };
};

const SEEDED_CONTACT_FALLBACKS = {
  "txn-seed-1": {
    studentEmail: "dharshan.mohan@learnix.edu",
    studentPhone: "+91 98765 43210",
  },
  "txn-seed-2": {
    studentEmail: "abishek.k@learnix.edu",
    studentPhone: "+91 91234 56789",
  },
};

const buildSeededTransactions = () => [
  {
    id: "txn-seed-1",
    orderId: "TXN-6b0fbd05210fb2987c296d49",
    shortRef: "7C296D48",
    studentName: "Dharshan Mohan",
    studentEmail: "dharshan.mohan@learnix.edu",
    studentPhone: "+91 98765 43210",
    courseId: "young-coders",
    courseTitle: "Young Coders: Logic, Web & Python",
    chapterTitle: "Introduction & Core Foundations",
    purchaseType: "single_chapter",
    instructorName: DEFAULT_INSTRUCTOR_NAME,
    instructorOrg: DEFAULT_ORG_LABEL,
    instructorEmail: "",
    totalPaid: 149,
    instructorSplit: 119,
    platformSplit: 30,
    status: "SETTLED",
    createdAt: "2026-12-01T06:39:01.000Z",
    seeded: true,
  },
  {
    id: "txn-seed-2",
    orderId: "TXN-6b0fbcd6d003fb947f55fb7a",
    shortRef: "7F55FB79",
    studentName: "Abishek K",
    studentEmail: "abishek.k@learnix.edu",
    studentPhone: "+91 91234 56789",
    courseId: "young-coders",
    courseTitle: "Young Coders: Logic, Web & Python",
    chapterTitle: "",
    purchaseType: "full_course",
    instructorName: DEFAULT_INSTRUCTOR_NAME,
    instructorOrg: DEFAULT_ORG_LABEL,
    instructorEmail: "",
    totalPaid: 799,
    instructorSplit: 639,
    platformSplit: 160,
    status: "SETTLED",
    createdAt: "2026-12-02T06:38:14.000Z",
    seeded: true,
  },
];

export const ensureFinanceTransactionsSeeded = () => {
  const alreadySeeded = localStorage.getItem(TXNS_SEED_FLAG_KEY);
  const existing = readJson(SPLIT_TXNS_STORAGE_KEY, null);
  if (!alreadySeeded || !Array.isArray(existing) || existing.length === 0) {
    const initial = Array.isArray(existing) && existing.length > 0
      ? existing
      : buildSeededTransactions();
    writeJson(SPLIT_TXNS_STORAGE_KEY, initial);
    localStorage.setItem(TXNS_SEED_FLAG_KEY, "1");
  }
};

export const getAllSplitTransactions = () => {
  ensureFinanceTransactionsSeeded();
  const list = readJson(SPLIT_TXNS_STORAGE_KEY, []);
  return Array.isArray(list) ? list : [];
};

/**
 * Records a split payment ledger entry when a learner purchases a course or chapter.
 */
export const recordSplitTransaction = ({
  course,
  chapter = null,
  student = null,
  amount,
  purchaseType = "full_course",
}) => {
  if (!course) return null;

  const existing = getAllSplitTransactions();
  const rawHex = buildRandomHex(24);
  const orderId = `TXN-${rawHex}`;
  const shortRef = rawHex.slice(-8).toUpperCase();

  const studentProfile = student?.profile || {};
  const studentName =
    `${studentProfile.firstName || ""} ${studentProfile.lastName || ""}`.trim() ||
    student?.name ||
    "KiddoLearn Student";

  const instructorName =
    typeof course.instructor === "string"
      ? course.instructor
      : course.instructor?.name || DEFAULT_INSTRUCTOR_NAME;

  const instructorOrg =
    course.instructor?.designation ||
    course.category ||
    DEFAULT_ORG_LABEL;

  const { totalPaid, instructorSplit, platformSplit } =
    computeSplitAmounts(amount);

  const newEntry = {
    id: `txn-${Date.now()}-${shortRef.toLowerCase()}`,
    orderId,
    shortRef,
    studentName,
    studentEmail: student?.email || "",
    studentPhone: studentProfile.phone || student?.phone || "",
    courseId: course.id,
    courseTitle: course.title || "Course Purchase",
    chapterTitle: purchaseType === "single_chapter" ? chapter?.title || "" : "",
    purchaseType,
    instructorName,
    instructorOrg,
    instructorEmail: course.instructorEmail || "",
    totalPaid,
    instructorSplit,
    platformSplit,
    status: "SETTLED",
    createdAt: new Date().toISOString(),
    seeded: false,
  };

  const nextList = [newEntry, ...existing];
  writeJson(SPLIT_TXNS_STORAGE_KEY, nextList);
  localStorage.setItem(TXNS_SEED_FLAG_KEY, "1");
  return newEntry;
};

/**
 * Returns split transactions scoped to the logged-in instructor and their courses.
 */
export const getInstructorFinanceTransactions = (user, instructorCourses = []) => {
  const all = getAllSplitTransactions();
  const identity = getInstructorIdentity(user);

  const ownedCourseIds = new Set(
    instructorCourses.map((c) => String(c.id || "").toLowerCase()).filter(Boolean)
  );
  const ownedCourseTitles = new Set(
    instructorCourses
      .map((c) => String(c.title || "").trim().toLowerCase())
      .filter(Boolean)
  );

  const scoped = all.filter((txn) => {
    if (txn.seeded) return false;
    if (
      identity.email &&
      txn.instructorEmail &&
      txn.instructorEmail.toLowerCase() === identity.email.toLowerCase()
    ) {
      return true;
    }
    if (
      txn.instructorName &&
      txn.instructorName.toLowerCase() === identity.name.toLowerCase()
    ) {
      return true;
    }
    const courseIdKey = String(txn.courseId || "").toLowerCase();
    const courseTitleKey = String(txn.courseTitle || "").trim().toLowerCase();
    return ownedCourseIds.has(courseIdKey) || ownedCourseTitles.has(courseTitleKey);
  });

  return scoped
    .map((txn) => {
      const seedContact = SEEDED_CONTACT_FALLBACKS[txn.id];
      const base = seedContact
        ? {
            ...txn,
            studentEmail: txn.studentEmail || seedContact.studentEmail,
            studentPhone: txn.studentPhone || seedContact.studentPhone,
          }
        : txn;

      return base.seeded
        ? {
            ...base,
            instructorName: identity.name,
            instructorOrg: identity.org,
          }
        : base;
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const formatInrAmount = (amount) => {
  const num = Math.round(Number(amount) || 0);
  return `₹${num.toLocaleString("en-IN")}`;
};

export const formatSplitTimestamp = (isoString) => {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
};

const escapeCsvValue = (value) => {
  const str = String(value ?? "");
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

export const exportFinanceReportCsv = (
  transactions = [],
  { startDate = "", endDate = "" } = {}
) => {
  const headers = [
    "Order ID",
    "Short Ref",
    "Student",
    "Course",
    "Chapter",
    "Purchase Type",
    "Instructor",
    "Total Paid (INR)",
    "Instructor Split 80% (INR)",
    "Platform Split 20% (INR)",
    "Split Status",
    "Timestamp",
  ];

  const rows = transactions.map((txn) => [
    txn.orderId,
    txn.shortRef,
    txn.studentName,
    txn.courseTitle,
    txn.chapterTitle || "-",
    txn.purchaseType === "single_chapter" ? "Single Chapter" : "Full Course",
    txn.instructorName,
    txn.totalPaid,
    txn.instructorSplit,
    txn.platformSplit,
    txn.status,
    formatSplitTimestamp(txn.createdAt),
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map(escapeCsvValue).join(","))
    .join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const dateSuffix =
    startDate && endDate ? `${startDate}-to-${endDate}` : "all-dates";
  link.href = url;
  link.download = `kiddolearn-split-settlements-${dateSuffix}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
