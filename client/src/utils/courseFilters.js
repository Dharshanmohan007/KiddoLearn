export const DEFAULT_COURSE_FILTERS = {
  subject: "all",
  board: "all",
  rating: "all",
  priceSort: "default",
};

export const SUBJECT_FILTER_OPTIONS = [
  { value: "all", label: "All Subjects" },
  { value: "Mathematics", label: "Maths" },
  { value: "Science", label: "Science" },
  { value: "English", label: "English" },
  { value: "Coding & Logic", label: "Coding & Logic" },
];

export const BOARD_FILTER_OPTIONS = [
  { value: "all", label: "All Boards" },
  { value: "CBSE", label: "CBSE" },
  { value: "State Board", label: "State Board" },
];

export const RATING_FILTER_OPTIONS = [
  { value: "all", label: "All Ratings" },
  { value: "4.9", label: "4.9★ & up" },
  { value: "4.8", label: "4.8★ & up" },
  { value: "4.7", label: "4.7★ & up" },
];

export const PRICE_SORT_OPTIONS = [
  { value: "default", label: "Price: Default" },
  { value: "low-to-high", label: "Price: Low to High" },
  { value: "high-to-low", label: "Price: High to Low" },
];

export function hasActiveCourseFilters(filters = DEFAULT_COURSE_FILTERS) {
  return (
    filters.subject !== "all" ||
    filters.board !== "all" ||
    filters.rating !== "all" ||
    filters.priceSort !== "default"
  );
}

/**
 * Shared filter + sort helper supporting both raw Course arrays (Catalog)
 * and wrapped entries (My Learning) via getCourse selector.
 */
export function filterAndSortCourses(
  items = [],
  { searchQuery = "", filters = DEFAULT_COURSE_FILTERS } = {},
  getCourse = (entry) => entry
) {
  const q = searchQuery.trim().toLowerCase();
  const minRating =
    filters.rating !== "all" ? Number(filters.rating) || 0 : 0;

  const filtered = items.filter((entry) => {
    const course = getCourse(entry);
    if (!course) return false;

    if (q) {
      const hay = [
        course.title,
        course.description,
        course.gradeLabel,
        course.category,
        course.board,
        course.instructor?.name,
        course.instructor?.designation,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }

    if (
      filters.subject !== "all" &&
      (course.category || "").toLowerCase() !== filters.subject.toLowerCase()
    ) {
      return false;
    }

    if (filters.board !== "all") {
      const courseBoard = (
        course.board ||
        course.eduCategory ||
        "CBSE"
      ).toLowerCase();
      if (courseBoard !== filters.board.toLowerCase()) return false;
    }

    if (minRating > 0 && Number(course.rating || 0) < minRating) {
      return false;
    }

    return true;
  });

  if (filters.priceSort === "low-to-high") {
    return [...filtered].sort(
      (a, b) => (Number(getCourse(a)?.fee) || 0) - (Number(getCourse(b)?.fee) || 0)
    );
  }

  if (filters.priceSort === "high-to-low") {
    return [...filtered].sort(
      (a, b) => (Number(getCourse(b)?.fee) || 0) - (Number(getCourse(a)?.fee) || 0)
    );
  }

  return filtered;
}
