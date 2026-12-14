import { Fragment, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import {
  X,
  Save,
  Check,
  Plus,
  Trash2,
  ImageIcon,
  Video,
  Play,
  Upload,
  ChevronDown,
  ArrowRight,
  ArrowLeft,
  FileText,
  Link2,
  Search,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import {
  formatFileSize,
  readImageFilePreview,
} from "../../services/instructorCourseService";

const LANGUAGE_OPTIONS = [
  "English",
  "Tamil",
  "Hindi",
  "Malayalam",
  "Telugu",
  "Kannada",
  "French",
  "Spanish",
];

const EDU_LEVEL_OPTIONS = [
  "Pre-KG",
  "1st Standard",
  "2nd Standard",
  "3rd Standard",
  "4th Standard",
  "5th Standard",
  "6th Standard",
  "7th Standard",
  "8th Standard",
  "9th Standard",
  "10th Standard",
  "11th Standard",
  "12th Standard",
  "UG",
  "PG",
  "PhD",
];

const EDU_CATEGORY_OPTIONS = [
  "CBSE",
  "ICSE",
  "State Board",
  "Competitive",
  "General",
];

const SPECIALIZATION_OPTIONS = [
  "Mathematics",
  "Science",
  "English",
  "Coding & Logic",
  "Physics",
  "Chemistry",
  "Biology",
  "Computer Science",
  "General",
];

const SKILL_LEVEL_OPTIONS = [
  "All Levels",
  "Beginner",
  "Intermediate",
  "Advanced",
];

const STEPS = [
  {
    number: 1,
    title: "Course Details & Media",
    subtitle: "Add heading, subheading, languages, creators, and cover media.",
  },
  {
    number: 2,
    title: "Course Content",
    subtitle: "Plan your course sections (chapters) and lecture topics.",
  },
  {
    number: 3,
    title: "Outcomes & Audience",
    subtitle:
      "Define learning outcomes, course includes, prerequisites, and target learners.",
  },
  {
    number: 4,
    title: "Resources, Pricing & Level",
    subtitle: "Attach files, set course price, and choose the academic level.",
  },
];

const toInputList = (arr) =>
  Array.isArray(arr) && arr.length > 0 ? arr : [""];

const getFilledCount = (list) =>
  list.filter((item) => String(item || "").trim() !== "").length;

const isYoutubeResourceUrl = (url = "") =>
  /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\//i.test(String(url).trim());

const isFileResourceItem = (item) => {
  if (!item || typeof item !== "object") return false;
  const url = String(item.url || "").trim();
  const type = String(item.type || "").toUpperCase();
  return (
    item.provider === "local" ||
    type === "PDF" ||
    type === "FILE" ||
    Boolean(item.originalName) ||
    /\/(uploads|raw\/upload)\//i.test(url) ||
    /\.(pdf|doc|docx|ppt|pptx|xls|xlsx|zip|rar|txt|csv|png|jpg|jpeg|webp|gif)(\?|$)/i.test(
      url
    )
  );
};

const partitionInitialResources = (rawResources, formatSize) => {
  if (rawResources && typeof rawResources === "object" && !Array.isArray(rawResources)) {
    return {
      files: Array.isArray(rawResources.files) ? rawResources.files : [],
      youtubeLinks: toInputList(rawResources.youtubeLinks),
      webLinks: toInputList(rawResources.webLinks),
    };
  }

  if (Array.isArray(rawResources) && rawResources.length > 0) {
    const files = [];
    const youtube = [];
    const web = [];

    rawResources.forEach((item, idx) => {
      if (!item || typeof item !== "object") return;
      const url = String(item.url || "").trim();
      if (!url) return;

      if (isYoutubeResourceUrl(url)) {
        youtube.push(url);
        return;
      }

      if (isFileResourceItem(item)) {
        const fallbackName =
          item.originalName ||
          item.title ||
          item.name ||
          url.split("/").pop()?.split("?")[0] ||
          `Resource File ${idx + 1}`;
        files.push({
          ...item,
          name: fallbackName,
          sizeLabel:
            item.meta ||
            item.sizeLabel ||
            (Number(item.size) > 0 ? formatSize(item.size) : "Attached file"),
        });
        return;
      }

      web.push(url);
    });

    return {
      files,
      youtubeLinks: toInputList(youtube),
      webLinks: toInputList(web),
    };
  }

  return {
    files: [],
    youtubeLinks: [""],
    webLinks: [""],
  };
};

function StepperDynamicList({
  sectionLabel,
  question,
  items,
  setItems,
  placeholder,
  addLabel,
}) {
  const handleChange = (index, value) => {
    const next = [...items];
    next[index] = value;
    setItems(next);
  };

  const handleAdd = () => setItems([...items, ""]);

  const handleRemove = (index) => {
    if (items.length === 1) {
      setItems([""]);
      return;
    }
    setItems(items.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
          {sectionLabel}
        </span>
        <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-semibold text-[#f0440a]">
          {getFilledCount(items)} added
        </span>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
        <label className="mb-3 block text-xs font-medium text-slate-600">
          {question}
        </label>

        <div className="space-y-2.5">
          {items.map((item, index) => (
            <div key={index} className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-[11px] font-bold text-[#f0440a]">
                {index + 1}
              </span>
              <input
                type="text"
                value={item}
                onChange={(event) => handleChange(index, event.target.value)}
                placeholder={placeholder}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#f0440a] focus:ring-2 focus:ring-[#f0440a]/15"
              />
              <button
                type="button"
                onClick={() => handleRemove(index)}
                aria-label={`Remove item ${index + 1}`}
                className="shrink-0 cursor-pointer p-1 text-slate-400 transition hover:text-red-500"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className="mt-3.5 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#f0440a] transition hover:text-[#cf3607]"
        >
          <Plus size={14} />
          {addLabel}
        </button>
      </div>
    </div>
  );
}

/**
 * Three-step blurred modal popup for creating or editing a course prior to
 * Admin approval.
 */
export default function CreateCourseModal({
  isOpen = false,
  initialCourse = null,
  ...props
}) {
  if (!isOpen) return null;
  return (
    <CreateCourseModalDialog
      key={initialCourse?.id || "new"}
      initialCourse={initialCourse}
      {...props}
    />
  );
}

function CreateCourseModalDialog({
  onClose,
  onSubmit,
  onSaveDraft,
  initialCourse = null,
}) {
  const { user } = useAuth();
  const currentUserName =
    `${user?.profile?.firstName || ""} ${user?.profile?.lastName || ""}`.trim() ||
    user?.email ||
    "";
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Step 1 fields — Details, Creators & Media
  const [heading, setHeading] = useState(
    () => initialCourse?.heading || initialCourse?.title || ""
  );
  const [subHeading, setSubHeading] = useState(
    () => initialCourse?.description || initialCourse?.subHeading || ""
  );
  const [authors, setAuthors] = useState(() => {
    const existing = (initialCourse?.authors || [])
      .map((a) => String(a || "").trim())
      .filter(Boolean);
    if (existing.length > 0) return existing;
    return currentUserName ? [currentUserName] : [];
  });
  const [authorSearch, setAuthorSearch] = useState("");
  const [authorResults, setAuthorResults] = useState([]);
  const [authorDropdownOpen, setAuthorDropdownOpen] = useState(false);

  useEffect(() => {
    if (!authorDropdownOpen) return undefined;
    let active = true;
    const timer = setTimeout(async () => {
      try {
        const token = localStorage.getItem("kiddo_key");
        const baseUrl =
          import.meta.env.VITE_API_BASE_URL || "http://localhost:9005/api";
        const res = await fetch(
          `${baseUrl}/auth/instructors/search?q=${encodeURIComponent(authorSearch.trim())}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        const json = await res.json();
        if (active && res.ok && json.success) {
          setAuthorResults(json.data || []);
        }
      } catch {
        // Ignore search error
      }
    }, 200);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [authorSearch, authorDropdownOpen]);
  const [languages, setLanguages] = useState(() =>
    Array.isArray(initialCourse?.languages) ? initialCourse.languages : []
  );
  const [isLanguageOpen, setIsLanguageOpen] = useState(false);

  const [thumbnail, setThumbnail] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState(
    () => initialCourse?.thumbnail?.url || initialCourse?.image || ""
  );
  const [thumbnailUrl, setThumbnailUrl] = useState(
    () => initialCourse?.thumbnail?.url || initialCourse?.image || ""
  );
  const [introVideo, setIntroVideo] = useState(null);
  const [introVideoMeta, setIntroVideoMeta] = useState(
    () => initialCourse?.introVideo || null
  );
  const [introVideoUrl, setIntroVideoUrl] = useState(
    () => initialCourse?.introVideo?.url || initialCourse?.introVideo?.videoUrl || ""
  );

  // Step 2 fields — Outcomes, Includes, Requirements & Audience
  const [learnItems, setLearnItems] = useState(() =>
    toInputList(initialCourse?.whatYouWillLearn || initialCourse?.highlights)
  );
  const [includesItems, setIncludesItems] = useState(() =>
    toInputList(initialCourse?.courseIncludes)
  );
  const [prerequisites, setPrerequisites] = useState(() =>
    toInputList(initialCourse?.prerequisites)
  );
  const [audienceItems, setAudienceItems] = useState(() =>
    toInputList(
      initialCourse?.targetAudience || initialCourse?.whoThisCourseIsFor
    )
  );

  // Step 3 fields — Resources, Pricing, Classification & Features
  const [initialPartitionedResources] = useState(() =>
    partitionInitialResources(initialCourse?.resources, formatFileSize)
  );
  const [resourceFiles, setResourceFiles] = useState(
    () => initialPartitionedResources.files
  );
  const [youtubeLinks, setYoutubeLinks] = useState(
    () => initialPartitionedResources.youtubeLinks
  );
  const [webLinks, setWebLinks] = useState(
    () => initialPartitionedResources.webLinks
  );

  const [price, setPrice] = useState(() => {
    const raw = initialCourse?.price ?? initialCourse?.fee;
    if (raw === undefined || raw === null || raw === "") return "";
    if (typeof raw === "number") return Number.isFinite(raw) ? String(raw) : "";
    return String(raw).replace(/[^0-9.]/g, "");
  });

  const initialEduLevel =
    initialCourse?.eduLevel || initialCourse?.level || initialCourse?.gradeLabel || "";
  const [eduLevel, setEduLevel] = useState(() => initialEduLevel);
  const [courseContent, setCourseContent] = useState(() => {
    const rawChapters =
      initialCourse?.chapters || initialCourse?.curriculum || [];
    if (Array.isArray(rawChapters) && rawChapters.length > 0) {
      return rawChapters.map((ch) => ({
        heading: ch.title || ch.heading || "",
        price: Number(ch.price) || 0,
        topics:
          Array.isArray(ch.lessons) && ch.lessons.length > 0
            ? ch.lessons.map((l) => ({
                heading: l.title || l.heading || "",
                description: l.description || "",
              }))
            : [{ heading: "", description: "" }],
      }));
    }
    return [
      { heading: "", price: 0, topics: [{ heading: "", description: "" }] },
    ];
  });
  const [eduCategory, setEduCategory] = useState(
    () => initialCourse?.eduCategory || "CBSE"
  );
  const [specialization, setSpecialization] = useState(
    () => initialCourse?.specialization || initialCourse?.category || "Mathematics"
  );
  const [skillLevel, setSkillLevel] = useState(
    () => initialCourse?.skillLevel || "All Levels"
  );

  const contentRef = useRef(null);
  const languageRef = useRef(null);
  const thumbnailInputRef = useRef(null);
  const videoInputRef = useRef(null);
  const resourceInputRef = useRef(null);

  useEffect(() => {
    if (contentRef.current) {
      contentRef.current.scrollTop = 0;
    }
  }, [currentStep]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (languageRef.current && !languageRef.current.contains(event.target)) {
        setIsLanguageOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLanguageToggle = (language) => {
    setLanguages((prev) =>
      prev.includes(language)
        ? prev.filter((item) => item !== language)
        : [...prev, language]
    );
  };

  const handleThumbnailChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Thumbnail image must be 10 MB or smaller.");
      return;
    }
    setThumbnail(file);
    setThumbnailUrl("");
    const preview = await readImageFilePreview(file);
    setThumbnailPreview(preview || URL.createObjectURL(file));
  };

  const handleThumbnailUrlChange = (value) => {
    setThumbnailUrl(value);
    setThumbnail(null);
    setThumbnailPreview(value.trim());
  };

  const handleThumbnailRemove = () => {
    setThumbnail(null);
    setThumbnailPreview("");
    setThumbnailUrl("");
  };

  const handleVideoChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > 50 * 1024 * 1024) {
      toast.error("Introduction video must be 50 MB or smaller.");
      return;
    }
    setIntroVideo(file);
    setIntroVideoUrl("");
    setIntroVideoMeta({
      name: file.name,
      size: file.size,
    });
  };

  const handleVideoRemove = () => {
    setIntroVideo(null);
    setIntroVideoMeta(null);
    setIntroVideoUrl("");
  };

  const handleResourceFilesChange = (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    const maxBytes = 25 * 1024 * 1024;
    const validFiles = [];
    files.forEach((file) => {
      if (file.size > maxBytes) {
        toast.error(`"${file.name}" exceeds the 25 MB resource file limit.`);
      } else {
        validFiles.push(file);
      }
    });
    if (validFiles.length > 0) {
      setResourceFiles((prev) => [...prev, ...validFiles]);
    }
  };

  const handleResourceFileRemove = (index) => {
    setResourceFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleLinkChange = (list, setList, index, value) => {
    const next = [...list];
    next[index] = value;
    setList(next);
  };

  const handleAddLink = (list, setList) => setList([...list, ""]);

  const handleRemoveLink = (list, setList, index) => {
    if (list.length === 1) {
      setList([""]);
      return;
    }
    setList(list.filter((_, i) => i !== index));
  };

  const hasIntroVideo =
    introVideo !== null ||
    Boolean(introVideoMeta?.name) ||
    introVideoUrl.trim() !== "";
  const hasThumbnail =
    thumbnail !== null ||
    Boolean(thumbnailPreview) ||
    thumbnailUrl.trim() !== "";

  const rawPriceStr = String(price ?? "").trim();
  const parsedPriceValue = Number(rawPriceStr);
  const hasValidPrice =
    rawPriceStr !== "" && !Number.isNaN(parsedPriceValue) && parsedPriceValue >= 0;

  const completedFields = [
    heading.trim() !== "",
    subHeading.trim() !== "",
    getFilledCount(authors) > 0,
    languages.length > 0,
    hasThumbnail,
    hasIntroVideo,
    getFilledCount(learnItems) > 0,
    getFilledCount(includesItems) > 0,
    getFilledCount(prerequisites) > 0,
    getFilledCount(audienceItems) > 0,
    resourceFiles.length > 0 ||
      getFilledCount(youtubeLinks) > 0 ||
      getFilledCount(webLinks) > 0,
    hasValidPrice,
    eduLevel !== "",
  ].filter(Boolean).length;

  const progressPercent = Math.round((completedFields / 13) * 100);

  const getCourseData = () => {
    const resolvedPrice = hasValidPrice ? parsedPriceValue : 0;
    return {
      id: initialCourse?.id || initialCourse?._id || "",
      heading: heading.trim(),
      subHeading: subHeading.trim(),
      description: subHeading.trim(),
      authors: authors.map((item) => item.trim()).filter(Boolean),
      languages,
      thumbnail,
      thumbnailPreview,
      thumbnailUrl: thumbnail instanceof File ? "" : thumbnailUrl.trim(),
      thumbnailPublicId: initialCourse?.thumbnail?.publicId || "",
      removeThumbnail:
        !hasThumbnail &&
        Boolean(initialCourse?.thumbnail?.url || initialCourse?.image),
      introVideo: introVideo || introVideoMeta,
      introVideoUrl: introVideo instanceof File ? "" : introVideoUrl.trim(),
      introVideoPublicId: initialCourse?.introVideo?.publicId || "",
      removeIntroVideo:
        !hasIntroVideo &&
        Boolean(
          initialCourse?.introVideo?.url || initialCourse?.introVideo?.videoUrl
        ),
      whatYouWillLearn: learnItems.map((item) => item.trim()).filter(Boolean),
      courseIncludes: includesItems.map((item) => item.trim()).filter(Boolean),
      prerequisites: prerequisites.map((item) => item.trim()).filter(Boolean),
      whoThisCourseIsFor: audienceItems.map((item) => item.trim()).filter(Boolean),
      targetAudience: audienceItems.map((item) => item.trim()).filter(Boolean),
      resources: {
        files: resourceFiles,
        youtubeLinks: youtubeLinks.map((item) => item.trim()).filter(Boolean),
        webLinks: webLinks.map((item) => item.trim()).filter(Boolean),
      },
      price: resolvedPrice,
      fee: resolvedPrice,
      eduLevel,
      level: eduLevel,
      eduCategory,
      specialization,
      skillLevel,
      courseContent: courseContent
        .map((sec, sIdx) => ({
          heading: String(sec.heading || "").trim(),
          price: Math.max(0, Number(sec.price) || 0),
          order: sIdx + 1,
          topics: (sec.topics || [])
            .map((t, tIdx) => ({
              heading: String(t.heading || "").trim(),
              description: String(t.description || "").trim(),
              order: tIdx + 1,
            }))
            .filter((t) => t.heading),
        }))
        .filter((sec) => sec.heading),
    };
  };

  const handleSaveDraftClick = async () => {
    if (!heading.trim()) {
      toast.error("Please enter at least a Course Heading before saving a draft.");
      setCurrentStep(1);
      return;
    }
    if (
      rawPriceStr !== "" &&
      (Number.isNaN(parsedPriceValue) || parsedPriceValue < 0)
    ) {
      toast.error("Course Price cannot be negative.");
      setCurrentStep(4);
      return;
    }
    if (!onSaveDraft) {
      onClose?.();
      return;
    }
    setIsSubmitting(true);
    try {
      await onSaveDraft(getCourseData());
      onClose?.();
    } catch (err) {
      toast.error(err?.message || "Failed to save draft.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleContinue = () => {
    setCurrentStep((prev) => Math.min(STEPS.length, prev + 1));
  };

  const handleGoBack = () => {
    setCurrentStep((prev) => Math.max(1, prev - 1));
  };

  const handleSubmit = async () => {
    if (!heading.trim()) {
      toast.error("Course Heading is required.");
      setCurrentStep(1);
      return;
    }
    if (!subHeading.trim()) {
      toast.error("Course Description is required.");
      setCurrentStep(1);
      return;
    }
    if (getFilledCount(authors) === 0) {
      toast.error("Please add at least one Author.");
      setCurrentStep(1);
      return;
    }
    if (languages.length === 0) {
      toast.error("Please select at least one Course Language.");
      setCurrentStep(1);
      return;
    }
    if (!hasValidPrice) {
      toast.error("Please enter a valid Course Price (enter 0 for free).");
      setCurrentStep(3);
      return;
    }
    if (!eduLevel) {
      toast.error("Please select an Education Level.");
      setCurrentStep(3);
      return;
    }
    if (!eduCategory) {
      toast.error("Please select an Education Category.");
      setCurrentStep(3);
      return;
    }
    if (!specialization) {
      toast.error("Please select a Specialization.");
      setCurrentStep(3);
      return;
    }
    if (!onSubmit) {
      onClose?.();
      return;
    }
    setIsSubmitting(true);
    try {
      await onSubmit(getCourseData());
      onClose?.();
    } catch (err) {
      toast.error(err?.message || "Failed to save course.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const displayedVideoName =
    introVideo?.name || introVideoMeta?.name || introVideoUrl.trim() || "";
  const displayedVideoSize =
    introVideo?.size !== undefined
      ? formatFileSize(introVideo.size)
      : introVideoMeta?.sizeLabel || "";

  const currentStepMeta = STEPS[currentStep - 1] || STEPS[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={initialCourse ? "Edit Course" : "Create Course"}
    >
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
        {/* ================= TOP HORIZONTAL STEPPER ================= */}
        <div className="shrink-0 border-b border-slate-200/80 bg-white px-6 pt-5 pb-4 sm:px-8 sm:pt-6">
          <div className="flex items-center justify-between gap-4">
            <div className="flex flex-1 items-center">
              {STEPS.map((step, index) => {
                const isCompleted = currentStep > step.number;
                const isActive = currentStep === step.number;
                const isLast = index === STEPS.length - 1;

                return (
                  <Fragment key={step.number}>
                    <button
                      type="button"
                      onClick={() => setCurrentStep(step.number)}
                      aria-label={`Go to step ${step.number}: ${step.title}`}
                      className={`flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-xs font-bold transition-all sm:h-9 sm:w-9 ${
                        isCompleted
                          ? "bg-[#ffe4d9] text-[#f0440a] shadow-xs"
                          : isActive
                            ? "border-2 border-[#f0440a] bg-white text-[#f0440a] ring-4 ring-[#ff7650]/20"
                            : "border border-slate-200 bg-slate-100 text-slate-400 hover:border-slate-300"
                      }`}
                    >
                      {isCompleted ? (
                        <Check size={15} strokeWidth={2.75} />
                      ) : (
                        step.number
                      )}
                    </button>

                    {!isLast && (
                      <div
                        className={`mx-2 flex-1 sm:mx-3 ${
                          isCompleted
                            ? "h-[2px] rounded-full bg-[#ff7650]"
                            : "h-0 border-t-2 border-dotted border-slate-300"
                        }`}
                      />
                    )}
                  </Fragment>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200 hover:text-slate-900"
            >
              <X size={16} />
            </button>
          </div>

          <div className="mt-5 flex items-end justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Step{" "}
                <span className="font-bold text-[#f0440a]">{currentStep}</span>{" "}
                of {STEPS.length}
              </p>
              <h2 className="headfont mt-1 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                {currentStepMeta.title}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {currentStepMeta.subtitle}
              </p>
            </div>

            <span className="hidden shrink-0 rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-bold text-[#f0440a] sm:inline-flex">
              {progressPercent}% filled
            </span>
          </div>
        </div>

        {/* ================= SCROLLABLE STEP CONTENT ================= */}
        <div
          ref={contentRef}
          className="flex-1 overflow-y-auto bg-white px-6 py-5 sm:px-8 sm:py-6"
        >
          {/* ================= STEP 1 OF 3 ================= */}
          {currentStep === 1 && (
            <div className="space-y-6">
              {/* Basic Course Info Fieldset */}
              <div className="space-y-2.5">
                <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                  Course Information
                </span>

                <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
                  {/* 1. Heading */}
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-600">
                      Course Heading <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={heading}
                        maxLength={80}
                        onChange={(event) => setHeading(event.target.value)}
                        placeholder="e.g. Blender 3D: Project-Based Live Session"
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 pr-14 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#f0440a] focus:ring-2 focus:ring-[#f0440a]/15"
                      />
                      <span className="absolute bottom-2.5 right-3 text-[10px] text-slate-400">
                        {heading.length}/80
                      </span>
                    </div>
                  </div>

                  {/* 2. Sub heading */}
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-600">
                      Course Sub Heading <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={subHeading}
                      onChange={(event) => setSubHeading(event.target.value)}
                      placeholder="e.g. Create professional 3D models through practical projects."
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#f0440a] focus:ring-2 focus:ring-[#f0440a]/15"
                    />
                  </div>

                  {/* 3. Languages */}
                  <div ref={languageRef}>
                    <label className="mb-1.5 block text-xs font-medium text-slate-600">
                      Course Languages <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setIsLanguageOpen(!isLanguageOpen)}
                        className={`flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-2 rounded-xl border bg-white px-3.5 py-2 text-left text-sm outline-none transition ${
                          isLanguageOpen
                            ? "border-[#f0440a] ring-2 ring-[#f0440a]/15"
                            : "border-slate-200"
                        }`}
                      >
                        {languages.length === 0 ? (
                          <span className="text-slate-400">
                            Select course languages
                          </span>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {languages.map((language) => (
                              <span
                                key={language}
                                className="inline-flex items-center gap-1 rounded-lg border border-[#ff7650]/30 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-[#f0440a]"
                              >
                                {language}
                                <span
                                  role="button"
                                  tabIndex={0}
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    handleLanguageToggle(language);
                                  }}
                                  onKeyDown={(event) => {
                                    if (
                                      event.key === "Enter" ||
                                      event.key === " "
                                    ) {
                                      event.preventDefault();
                                      event.stopPropagation();
                                      handleLanguageToggle(language);
                                    }
                                  }}
                                  className="cursor-pointer text-[#f0440a]/70 hover:text-[#f0440a]"
                                >
                                  <X size={12} />
                                </span>
                              </span>
                            ))}
                          </div>
                        )}
                        <ChevronDown
                          size={16}
                          className={`shrink-0 text-slate-500 transition ${
                            isLanguageOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      {isLanguageOpen && (
                        <div className="absolute left-0 right-0 top-full z-20 mt-2 max-h-52 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
                          {LANGUAGE_OPTIONS.map((language) => {
                            const isSelected = languages.includes(language);
                            return (
                              <button
                                key={language}
                                type="button"
                                onClick={() => handleLanguageToggle(language)}
                                className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm transition ${
                                  isSelected
                                    ? "bg-indigo-50 font-semibold text-[#f0440a]"
                                    : "text-slate-800 hover:bg-slate-50"
                                }`}
                              >
                                {language}
                                <span
                                  className={`flex h-4 w-4 items-center justify-center rounded border ${
                                    isSelected
                                      ? "border-[#f0440a] bg-[#f0440a] text-white"
                                      : "border-slate-300"
                                  }`}
                                >
                                  {isSelected && (
                                    <Check size={11} strokeWidth={3} />
                                  )}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* 4. Authors */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                    Course Authors
                  </span>
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-semibold text-[#f0440a]">
                    {authors.length} added
                  </span>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
                  <label className="mb-3 block text-xs font-medium text-slate-600">
                    Select instructors from KiddoLearn who created this course
                  </label>

                  {authors.length > 0 && (
                    <div className="mb-3 flex flex-wrap gap-2">
                      {authors.map((authorName) => (
                        <span
                          key={authorName}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#f0440a]/25 bg-white px-3 py-1 text-xs font-semibold text-slate-800 shadow-2xs"
                        >
                          <span>{authorName}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setAuthors((prev) =>
                                prev.filter((a) => a !== authorName)
                              )
                            }
                            aria-label={`Remove ${authorName}`}
                            className="cursor-pointer rounded-full p-0.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                          >
                            <X size={12} />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="relative">
                    <Search
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      value={authorSearch}
                      onFocus={() => setAuthorDropdownOpen(true)}
                      onBlur={() =>
                        setTimeout(() => setAuthorDropdownOpen(false), 180)
                      }
                      onChange={(e) => {
                        setAuthorSearch(e.target.value);
                        setAuthorDropdownOpen(true);
                      }}
                      placeholder="Search and add instructor..."
                      className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-[#f0440a]"
                    />

                    {authorDropdownOpen && (
                      <div className="absolute left-0 right-0 top-full z-20 mt-1.5 max-h-48 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                        {authorResults.filter((r) => !authors.includes(r.name))
                          .length === 0 ? (
                          <p className="px-3 py-2 text-xs text-slate-400">
                            No matching instructors found.
                          </p>
                        ) : (
                          authorResults
                            .filter((r) => !authors.includes(r.name))
                            .map((inst) => (
                              <button
                                key={inst.id}
                                type="button"
                                onMouseDown={(e) => {
                                  e.preventDefault();
                                  setAuthors((prev) =>
                                    prev.includes(inst.name)
                                      ? prev
                                      : [...prev, inst.name]
                                  );
                                  setAuthorSearch("");
                                  setAuthorDropdownOpen(false);
                                }}
                                className="flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition hover:bg-slate-50"
                              >
                                <span className="font-semibold text-slate-800">
                                  {inst.name}
                                </span>
                                <span className="text-[11px] text-slate-400">
                                  {inst.email}
                                </span>
                              </button>
                            ))
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* 5 & 6. Media (Thumbnail & Introduction Video) */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {/* 5. Thumbnail */}
                <div className="space-y-2.5">
                  <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                    Course Thumbnail
                  </span>

                  <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                    <div className="mb-3 flex items-center gap-2 text-xs font-medium text-slate-600">
                      <ImageIcon size={15} className="shrink-0 text-[#f0440a]" />
                      <span className="truncate">
                        Cover image (16:9 · 1280 × 720)
                      </span>
                    </div>

                    <input
                      type="file"
                      accept="image/png, image/jpeg, image/webp"
                      ref={thumbnailInputRef}
                      onChange={handleThumbnailChange}
                      className="hidden"
                    />

                    {thumbnailPreview ? (
                      <div className="relative h-44 overflow-hidden rounded-xl border border-slate-200 bg-white">
                        <img
                          src={thumbnailPreview}
                          alt="Course thumbnail"
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => thumbnailInputRef.current?.click()}
                            className="cursor-pointer rounded-full bg-white px-4 py-1.5 text-[11px] font-semibold text-slate-900 shadow-md hover:bg-slate-50"
                          >
                            Replace
                          </button>
                          <button
                            type="button"
                            onClick={handleThumbnailRemove}
                            className="flex cursor-pointer items-center gap-1 rounded-full bg-white px-4 py-1.5 text-[11px] font-semibold text-slate-900 shadow-md hover:bg-slate-50"
                          >
                            <Trash2 size={12} />
                            Remove
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => thumbnailInputRef.current?.click()}
                        className="flex h-44 w-full cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-3 transition hover:border-[#f0440a] hover:bg-indigo-50/50"
                      >
                        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-50 text-[#f0440a]">
                          <Upload size={18} />
                        </span>
                        <span className="mt-3 text-xs font-semibold text-slate-900">
                          Click to upload thumbnail
                        </span>
                        <span className="mt-1 text-[11px] text-slate-400">
                          JPG, PNG or WEBP
                        </span>
                      </button>
                    )}

                    <input
                      type="url"
                      value={thumbnailUrl}
                      onChange={(e) => handleThumbnailUrlChange(e.target.value)}
                      placeholder="Or paste thumbnail URL (https://...)"
                      className="mt-3 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#f0440a]"
                    />
                  </div>
                </div>

                {/* 6. Introduction video */}
                <div className="space-y-2.5">
                  <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                    Introduction Video
                  </span>

                  <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                    <div className="mb-3 flex items-center gap-2 text-xs font-medium text-slate-600">
                      <Video size={15} className="shrink-0 text-[#f0440a]" />
                      <span className="truncate">MP4, MOV or WEBM · Max 50 MB</span>
                    </div>

                    <input
                      type="file"
                      accept="video/mp4, video/quicktime, video/webm"
                      ref={videoInputRef}
                      onChange={handleVideoChange}
                      className="hidden"
                    />

                    {hasIntroVideo ? (
                      <div className="flex h-44 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-4">
                        <div className="flex items-center gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[#f0440a] text-[#f0440a]">
                            <Play size={16} fill="currentColor" />
                          </span>
                          <div className="min-w-0">
                            <p className="max-w-[160px] truncate text-xs font-semibold text-slate-900">
                              {displayedVideoName}
                            </p>
                            <p className="mt-0.5 text-[11px] text-slate-400">
                              {displayedVideoSize
                                ? `${displayedVideoSize} · Ready`
                                : "Ready to preview"}
                            </p>
                          </div>
                        </div>
                        <div className="mt-5 flex gap-2">
                          <button
                            type="button"
                            onClick={() => videoInputRef.current?.click()}
                            className="cursor-pointer rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-[11px] font-semibold text-slate-900 hover:bg-slate-100"
                          >
                            Replace
                          </button>
                          <button
                            type="button"
                            onClick={handleVideoRemove}
                            className="flex cursor-pointer items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-[11px] font-semibold text-slate-900 hover:bg-slate-100"
                          >
                            <Trash2 size={12} />
                            Remove
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => videoInputRef.current?.click()}
                        className="flex h-44 w-full cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-3 transition hover:border-[#f0440a] hover:bg-indigo-50/50"
                      >
                        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-50 text-[#f0440a]">
                          <Upload size={18} />
                        </span>
                        <span className="mt-3 text-xs font-semibold text-slate-900">
                          Click to upload video
                        </span>
                        <span className="mt-1 text-[11px] text-slate-400">
                          MP4 or MOV
                        </span>
                      </button>
                    )}

                    <input
                      type="url"
                      value={introVideoUrl}
                      onChange={(e) => {
                        setIntroVideoUrl(e.target.value);
                        setIntroVideo(null);
                        setIntroVideoMeta(null);
                      }}
                      placeholder="Or paste intro video URL (https://...)"
                      className="mt-3 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#f0440a]"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= STEP 2 OF 3 ================= */}
          {currentStep === 3 && (
            <div className="space-y-6">
              {/* 7. What you will learn */}
              <StepperDynamicList
                sectionLabel="What You Will Learn"
                question="Add clear, measurable learning outcomes for students"
                items={learnItems}
                setItems={setLearnItems}
                placeholder="e.g. Understand the fundamentals of Blender"
                addLabel="Add Another Outcome"
              />

              {/* 8. Course includes */}
              <StepperDynamicList
                sectionLabel="Course Includes"
                question="List everything included with this course"
                items={includesItems}
                setItems={setIncludesItems}
                placeholder="e.g. 12 hours of on-demand video"
                addLabel="Add Another Item"
              />

              {/* 9. Pre-requisites */}
              <StepperDynamicList
                sectionLabel="Pre-requisites"
                question="What should students know or have before starting?"
                items={prerequisites}
                setItems={setPrerequisites}
                placeholder="e.g. Basic computer knowledge"
                addLabel="Add Requirement"
              />

              {/* 10. Who this course is for */}
              <StepperDynamicList
                sectionLabel="Target Audience"
                question="Describe the learners who will benefit the most"
                items={audienceItems}
                setItems={setAudienceItems}
                placeholder="e.g. Beginners interested in 3D design"
                addLabel="Add Audience"
              />
            </div>
          )}

          {/* ================= STEP 3 OF 3 ================= */}
          {currentStep === 4 && (
            <div className="space-y-6">
              {/* 11. Resources */}
              <div className="space-y-2.5">
                <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                  Resources & Links
                </span>

                <div className="space-y-5 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
                  {/* Resource files */}
                  <div>
                    <div className="mb-2.5 flex items-center gap-2 text-xs font-medium text-slate-600">
                      <FileText size={15} className="text-[#f0440a]" />
                      Files (PDF, DOC, PPT, ZIP)
                    </div>

                    <input
                      type="file"
                      multiple
                      accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.zip,.rar,.txt,.csv,.png,.jpg,.jpeg,.webp"
                      ref={resourceInputRef}
                      onChange={handleResourceFilesChange}
                      className="hidden"
                    />

                    <button
                      type="button"
                      onClick={() => resourceInputRef.current?.click()}
                      className="flex w-full cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white py-6 transition hover:border-[#f0440a] hover:bg-indigo-50/50"
                    >
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-50 text-[#f0440a]">
                        <Upload size={16} />
                      </span>
                      <span className="mt-2.5 text-xs font-semibold text-slate-900">
                        Click to upload files
                      </span>
                      <span className="mt-0.5 text-[11px] text-slate-400">
                        You can select multiple files
                      </span>
                    </button>

                    {resourceFiles.length > 0 && (
                      <div className="mt-3 space-y-2">
                        {resourceFiles.map((file, index) => (
                          <div
                            key={index}
                            className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2"
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-[#f0440a]">
                                <FileText size={14} />
                              </span>
                              <div>
                                <p className="max-w-[260px] truncate text-xs font-semibold text-slate-900">
                                  {file.name}
                                </p>
                                <p className="text-[10px] text-slate-400">
                                  {file.sizeLabel || formatFileSize(file.size)}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleResourceFileRemove(index)}
                              className="cursor-pointer p-1 text-slate-400 transition hover:text-red-500"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* YouTube links */}
                  <div>
                    <div className="mb-2.5 flex items-center gap-2 text-xs font-medium text-slate-600">
                      <Video size={15} className="text-[#f0440a]" />
                      YouTube video links
                    </div>

                    <div className="space-y-2.5">
                      {youtubeLinks.map((link, index) => (
                        <div key={index} className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-[11px] font-bold text-[#f0440a]">
                            {index + 1}
                          </span>
                          <input
                            type="url"
                            value={link}
                            onChange={(event) =>
                              handleLinkChange(
                                youtubeLinks,
                                setYoutubeLinks,
                                index,
                                event.target.value
                              )
                            }
                            placeholder="https://www.youtube.com/watch?v=..."
                            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#f0440a] focus:ring-2 focus:ring-[#f0440a]/15"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              handleRemoveLink(
                                youtubeLinks,
                                setYoutubeLinks,
                                index
                              )
                            }
                            className="shrink-0 cursor-pointer p-1 text-slate-400 transition hover:text-red-500"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        handleAddLink(youtubeLinks, setYoutubeLinks)
                      }
                      className="mt-3 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#f0440a] hover:text-[#cf3607]"
                    >
                      <Plus size={14} />
                      Add YouTube Link
                    </button>
                  </div>

                  {/* Web links */}
                  <div>
                    <div className="mb-2.5 flex items-center gap-2 text-xs font-medium text-slate-600">
                      <Link2 size={15} className="text-[#f0440a]" />
                      Web links
                    </div>

                    <div className="space-y-2.5">
                      {webLinks.map((link, index) => (
                        <div key={index} className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-[11px] font-bold text-[#f0440a]">
                            {index + 1}
                          </span>
                          <input
                            type="url"
                            value={link}
                            onChange={(event) =>
                              handleLinkChange(
                                webLinks,
                                setWebLinks,
                                index,
                                event.target.value
                              )
                            }
                            placeholder="https://example.com"
                            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#f0440a] focus:ring-2 focus:ring-[#f0440a]/15"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              handleRemoveLink(webLinks, setWebLinks, index)
                            }
                            className="shrink-0 cursor-pointer p-1 text-slate-400 transition hover:text-red-500"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleAddLink(webLinks, setWebLinks)}
                      className="mt-3 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#f0440a] hover:text-[#cf3607]"
                    >
                      <Plus size={14} />
                      Add Web Link
                    </button>
                  </div>
                </div>
              </div>

              {/* 12. Course Pricing */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                    Course Pricing
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                      hasValidPrice
                        ? parsedPriceValue === 0
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-indigo-50 text-[#f0440a]"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {hasValidPrice
                      ? parsedPriceValue === 0
                        ? "Free Course"
                        : `₹${parsedPriceValue.toLocaleString("en-IN")}`
                      : "Required"}
                  </span>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
                  <label
                    htmlFor="course-price-input"
                    className="mb-1.5 block text-xs font-medium text-slate-600"
                  >
                    Course Price (₹) <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-500">
                      ₹
                    </span>
                    <input
                      id="course-price-input"
                      name="price"
                      type="number"
                      min={0}
                      step="1"
                      required
                      value={price}
                      onChange={(event) => setPrice(event.target.value)}
                      placeholder="e.g. 499 (enter 0 for free)"
                      className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-8 pr-4 text-sm font-semibold text-slate-900 outline-none transition placeholder:font-normal placeholder:text-slate-400 focus:border-[#f0440a] focus:ring-2 focus:ring-[#f0440a]/15"
                    />
                  </div>
                  <p className="mt-2 text-[11px] text-slate-500">
                    Set 0 to offer this course for free, or enter the full-course enrollment price.
                  </p>
                </div>
              </div>

              {/* 13. Course Classification & Settings */}
              <div className="space-y-2.5">
                <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                  Course Classification &amp; Features
                </span>

                <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-600">
                        Education Level <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <select
                          value={eduLevel}
                          onChange={(event) => setEduLevel(event.target.value)}
                          className={`w-full appearance-none rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-[#f0440a] focus:ring-2 focus:ring-[#f0440a]/15 ${
                            eduLevel === "" ? "text-slate-400" : "text-slate-900"
                          }`}
                        >
                          <option value="" disabled>
                            Select level
                          </option>
                          {(eduLevel && !EDU_LEVEL_OPTIONS.includes(eduLevel)
                            ? [eduLevel, ...EDU_LEVEL_OPTIONS]
                            : EDU_LEVEL_OPTIONS
                          ).map((option) => (
                            <option
                              key={option}
                              value={option}
                              className="text-slate-900"
                            >
                              {option}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          size={16}
                          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-600"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-600">
                        Education Category / Board <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <select
                          value={eduCategory}
                          onChange={(event) => setEduCategory(event.target.value)}
                          className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#f0440a] focus:ring-2 focus:ring-[#f0440a]/15"
                        >
                          {(eduCategory && !EDU_CATEGORY_OPTIONS.includes(eduCategory)
                            ? [eduCategory, ...EDU_CATEGORY_OPTIONS]
                            : EDU_CATEGORY_OPTIONS
                          ).map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          size={16}
                          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-600"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-600">
                        Specialization / Subject <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <select
                          value={specialization}
                          onChange={(event) => setSpecialization(event.target.value)}
                          className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#f0440a] focus:ring-2 focus:ring-[#f0440a]/15"
                        >
                          {(specialization &&
                          !SPECIALIZATION_OPTIONS.includes(specialization)
                            ? [specialization, ...SPECIALIZATION_OPTIONS]
                            : SPECIALIZATION_OPTIONS
                          ).map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          size={16}
                          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-600"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-600">
                        Skill Level
                      </label>
                      <div className="relative">
                        <select
                          value={skillLevel}
                          onChange={(event) => setSkillLevel(event.target.value)}
                          className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#f0440a] focus:ring-2 focus:ring-[#f0440a]/15"
                        >
                          {(skillLevel && !SKILL_LEVEL_OPTIONS.includes(skillLevel)
                            ? [skillLevel, ...SKILL_LEVEL_OPTIONS]
                            : SKILL_LEVEL_OPTIONS
                          ).map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          size={16}
                          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-600"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          {currentStep === 2 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                    Course Content Outline
                  </span>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Add sections (chapters) and lecture topics. You can upload
                    videos for each topic after admin approves the course.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setCourseContent((prev) => [
                      ...prev,
                      {
                        heading: "",
                        price: 0,
                        topics: [{ heading: "", description: "" }],
                      },
                    ])
                  }
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[#f0440a] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#cf3607]"
                >
                  <Plus size={14} />
                  Add Section
                </button>
              </div>

              <div className="space-y-4">
                {courseContent.map((sec, sIdx) => (
                  <div
                    key={sIdx}
                    className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
                  >
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-xs font-bold text-[#f0440a]">
                        {String(sIdx + 1).padStart(2, "0")}
                      </span>
                      <input
                        type="text"
                        value={sec.heading}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCourseContent((prev) =>
                            prev.map((item, i) =>
                              i === sIdx ? { ...item, heading: val } : item
                            )
                          );
                        }}
                        placeholder={`Section ${sIdx + 1} title (e.g. Introduction)`}
                        className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none transition focus:border-[#f0440a]"
                      />
                      <input
                        type="number"
                        min={0}
                        value={sec.price}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCourseContent((prev) =>
                            prev.map((item, i) =>
                              i === sIdx ? { ...item, price: val } : item
                            )
                          );
                        }}
                        placeholder="Price (₹)"
                        title="Section price (0 = free)"
                        className="w-24 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-[#f0440a]"
                      />
                      {courseContent.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setCourseContent((prev) =>
                              prev.filter((_, i) => i !== sIdx)
                            )
                          }
                          title="Remove section"
                          className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-xl border border-slate-200 bg-white text-slate-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>

                    {/* Topics inside Section */}
                    <div className="mt-3 space-y-2 pl-4 sm:pl-10">
                      {(sec.topics || []).map((topic, tIdx) => (
                        <div key={tIdx} className="flex items-center gap-2">
                          <span className="text-[11px] font-bold text-slate-400">
                            {tIdx + 1}.
                          </span>
                          <input
                            type="text"
                            value={topic.heading}
                            onChange={(e) => {
                              const val = e.target.value;
                              setCourseContent((prev) =>
                                prev.map((item, i) =>
                                  i === sIdx
                                    ? {
                                        ...item,
                                        topics: item.topics.map((t, ti) =>
                                          ti === tIdx
                                            ? { ...t, heading: val }
                                            : t
                                        ),
                                      }
                                    : item
                                )
                              );
                            }}
                            placeholder={`Topic ${tIdx + 1} title`}
                            className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 outline-none transition focus:border-[#f0440a]"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setCourseContent((prev) =>
                                prev.map((item, i) => {
                                  if (i !== sIdx) return item;
                                  if (item.topics.length <= 1) {
                                    return {
                                      ...item,
                                      topics: [{ heading: "", description: "" }],
                                    };
                                  }
                                  return {
                                    ...item,
                                    topics: item.topics.filter(
                                      (_, ti) => ti !== tIdx
                                    ),
                                  };
                                })
                              )
                            }
                            title="Remove topic"
                            className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-lg border border-slate-200 bg-white text-slate-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ))}

                      <button
                        type="button"
                        onClick={() =>
                          setCourseContent((prev) =>
                            prev.map((item, i) =>
                              i === sIdx
                                ? {
                                    ...item,
                                    topics: [
                                      ...item.topics,
                                      { heading: "", description: "" },
                                    ],
                                  }
                                : item
                            )
                          )
                        }
                        className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#f0440a] transition hover:text-[#cf3607]"
                      >
                        <Plus size={13} />
                        Add Topic
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ================= FOOTER ================= */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-200/80 bg-white px-6 py-4 sm:px-8">
          <div className="flex items-center gap-4">
            {currentStep > 1 && (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleGoBack}
                className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-700 transition hover:text-slate-900 disabled:opacity-50"
              >
                <ArrowLeft size={14} />
                Go back
              </button>
            )}

            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleSaveDraftClick}
              className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-[#f0440a] disabled:opacity-50"
            >
              <Save size={14} />
              Save Draft
            </button>
          </div>

          {currentStep < STEPS.length ? (
            <button
              type="button"
              onClick={handleContinue}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#f0440a] px-6 py-2.5 text-xs font-bold text-white shadow-lg shadow-[#f0440a]/25 transition hover:bg-[#cf3607]"
            >
              Continue
              <ArrowRight size={14} />
            </button>
          ) : (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleSubmit}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#f0440a] px-6 py-2.5 text-xs font-bold text-white shadow-lg shadow-[#f0440a]/25 transition hover:bg-[#cf3607] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting
                ? initialCourse
                  ? "Saving..."
                  : "Creating..."
                : initialCourse
                  ? "Save Changes"
                  : "Create Course"}
              <Check size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
