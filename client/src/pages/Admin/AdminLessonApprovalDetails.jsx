import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import {
  Check,
  Clock,
  Film,
  Play,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import Breadcrumbs from "../../components/common/Breadcrumbs";
import CourseVideoModal from "../../components/common/CourseVideoModal";
import RejectCourseModal from "../../components/Admin/RejectCourseModal";
import { normalizeCourse } from "../../utils/courseNormalizer";

const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:9005/api";

const STATUS_BADGES = {
  approved: {
    label: "Approved",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  rejected: {
    label: "Rejected",
    className: "bg-red-50 text-red-700 border-red-200",
  },
  pending: {
    label: "Pending",
    className: "bg-amber-50 text-amber-800 border-amber-200",
  },
};

const hasUploadedMedia = (video) => {
  const mediaStatus = String(video?.videoMeta?.status || "").toLowerCase();
  return Boolean(
    mediaStatus === "ready" ||
      video?.videoUrl ||
      video?.videoMeta?.size > 0 ||
      video?.videoMeta?.originalName
  );
};

export default function AdminLessonApprovalDetails({ courseId }) {
  const location = useLocation();
  const [course, setCourse] = useState(location.state?.course || null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedChapterId, setSelectedChapterId] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectLoading, setRejectLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [activeVideo, setActiveVideo] = useState(null);

  const loadCourseDetails = useCallback(async () => {
    if (!courseId) return null;
    const token = localStorage.getItem("kiddo_key");
    const res = await fetch(`${API_URL}/courses/${courseId}`, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || "Failed to load course lessons");
    }
    if (data.success && data.data) {
      return normalizeCourse(data.data);
    }
    return null;
  }, [courseId]);

  useEffect(() => {
    let active = true;
    loadCourseDetails()
      .then((normalized) => {
        if (active && normalized) setCourse(normalized);
      })
      .catch((err) => {
        if (active) toast.error(err.message || "Failed to load course details");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [loadCourseDetails]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const normalized = await loadCourseDetails();
      if (normalized) setCourse(normalized);
    } catch (err) {
      toast.error(err.message || "Failed to load course details");
    } finally {
      setRefreshing(false);
    }
  };

  const videos = useMemo(() => {
    if (!course?.chapters) return [];
    return course.chapters
      .flatMap((chapter) =>
        (chapter.lessons || []).map((lesson) => ({
          ...lesson,
          chapterId: chapter.id,
          chapterTitle: lesson.chapterTitle || chapter.title,
          chapterNumber: lesson.chapterNumber || chapter.number,
        }))
      )
      .filter((v) => hasUploadedMedia(v));
  }, [course]);

  const approvedCount = useMemo(
    () => videos.filter((v) => v.approvalStatus === "approved").length,
    [videos]
  );

  const chapters = useMemo(() => course?.chapters || [], [course]);

  const filteredVideos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return videos.filter((v) => {
      const matchesChapter =
        selectedChapterId === "all" || v.chapterId === selectedChapterId;
      if (!matchesChapter) return false;
      const statusKey = v.approvalStatus || "pending";
      const matchesStatus =
        selectedStatus === "all" || statusKey === selectedStatus;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        v.title.toLowerCase().includes(q) ||
        v.chapterTitle.toLowerCase().includes(q)
      );
    });
  }, [videos, searchQuery, selectedChapterId, selectedStatus]);

  const updateLocalVideoStatus = (videoId, nextStatus, reason = "") => {
    setCourse((prev) => {
      if (!prev) return prev;
      const nextChapters = (prev.chapters || []).map((ch) => ({
        ...ch,
        lessons: (ch.lessons || []).map((v) =>
          v.id === videoId
            ? {
                ...v,
                approvalStatus: nextStatus,
                rejectionReason: nextStatus === "rejected" ? reason : "",
              }
            : v
        ),
      }));
      const nextApprovedCount = nextChapters
        .flatMap((ch) => ch.lessons || [])
        .filter((v) => v.approvalStatus === "approved").length;
      return {
        ...prev,
        chapters: nextChapters,
        approvedVideosCount: nextApprovedCount,
      };
    });
  };

  const submitVideoStatusChange = async (videoId, nextStatus, reason = "") => {
    const action = nextStatus === "approved" ? "approve" : "reject";
    setActionLoadingId(videoId);
    try {
      const token = localStorage.getItem("kiddo_key");
      const res = await fetch(`${API_URL}/videos/${videoId}/${action}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body:
          nextStatus === "rejected" ? JSON.stringify({ reason }) : undefined,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || `Failed to ${action} video`);
      }

      updateLocalVideoStatus(videoId, nextStatus, reason);
      if (nextStatus === "approved") {
        toast.success("Lesson video approved!");
      } else {
        toast.warn("Lesson video rejected.");
      }
      return true;
    } catch (err) {
      toast.error(err.message || "Failed to update video status");
      return false;
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleConfirmReject = async (reason) => {
    if (!rejectTarget) return;
    setRejectLoading(true);
    const ok = await submitVideoStatusChange(
      rejectTarget.id,
      "rejected",
      reason
    );
    setRejectLoading(false);
    if (ok) setRejectTarget(null);
  };

  const handleOpenVideoModal = (video) => {
    if (!hasUploadedMedia(video)) {
      toast.info("Instructor has not uploaded a video for this topic yet.");
      return;
    }
    setActiveVideo(video);
    setModalOpen(true);
  };

  return (
    <div className="flex h-full min-w-0 flex-col bg-white">
      {/* Top Breadcrumb + Course Info */}
      <div className="flex flex-col gap-4 border-b border-slate-200 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Breadcrumbs
            items={[
              { label: "Home", to: "/admin" },
              { label: "Lesson Approval", to: "/admin/lesson-approval" },
              { label: course?.title || "Course Lessons" },
            ]}
            backTo="/admin/lesson-approval"
            backLabel="Back to Lesson Approval"
          />

          <div className="flex items-center gap-2.5">
            {course && (
              <span
                className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${
                  videos.length > 0 && approvedCount === videos.length
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-amber-50 text-amber-800"
                }`}
              >
                {approvedCount}/{videos.length} Approved
              </span>
            )}
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              title="Refresh course videos"
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white p-2 text-xs font-semibold text-slate-600 transition-all hover:bg-slate-50 active:scale-95 disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
              />
            </button>
          </div>
        </div>

        {/* Search (left) & Chapter + Status Filter Dropdowns (right) */}
        {course && (
          <div className="flex w-full flex-col justify-between gap-3 md:flex-row md:items-center">
            <div className="relative min-w-0 flex-1 md:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search lesson video..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-[#f0440a] focus:bg-white"
              />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5">
              <select
                aria-label="Filter by chapter"
                value={selectedChapterId}
                onChange={(e) => setSelectedChapterId(e.target.value)}
                className="w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 text-sm font-medium text-slate-700 outline-none transition focus:border-[#f0440a] focus:bg-white sm:w-56"
              >
                <option value="all">All Chapters</option>
                {chapters.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    Ch {ch.number} • {ch.title}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by status"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 text-sm font-medium text-slate-700 outline-none transition focus:border-[#f0440a] focus:bg-white sm:w-44"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Videos Table */}
      <div className="flex-1 overflow-auto">
        {loading && !course ? (
          <div className="flex flex-col items-center justify-center py-16 text-sm text-slate-400">
            <RefreshCw className="mb-2 h-6 w-6 animate-spin text-[#f0440a]" />
            Loading course videos...
          </div>
        ) : !course ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Course record not found.
          </div>
        ) : (
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="whitespace-nowrap border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3.5">Video</th>
                <th className="px-4 py-3.5">Chapter</th>
                <th className="px-4 py-3.5">Duration</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredVideos.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-500">
                    {videos.length === 0
                      ? "No lesson videos uploaded for this course yet."
                      : "No videos match your search."}
                  </td>
                </tr>
              ) : (
                filteredVideos.map((video) => {
                  const statusKey = video.approvalStatus || "pending";
                  const isUploaded = hasUploadedMedia(video);
                  const badge = !isUploaded
                    ? {
                        label: "Not Uploaded",
                        className:
                          "bg-slate-100 text-slate-600 border-slate-200",
                      }
                    : STATUS_BADGES[statusKey] || STATUS_BADGES.pending;
                  const isApproved = statusKey === "approved";
                  const isRejected = statusKey === "rejected";
                  const isBusy = actionLoadingId === video.id;

                  return (
                    <tr
                      key={video.id}
                      className="transition-colors"
                    >
                      {/* Clickable Video Cell -> Opens Video Play Modal */}
                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => handleOpenVideoModal(video)}
                          className="group/vid flex w-full max-w-md cursor-pointer items-center gap-3 text-left"
                          title="Click to play video"
                        >
                          <div className="relative h-12 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-900 shadow-xs">
                            <img
                              src={course.image}
                              alt={video.title}
                              className="h-full w-full object-cover opacity-75 transition-transform duration-300 group-hover/vid:scale-105"
                            />
                            <span className="absolute inset-0 flex items-center justify-center bg-black/30">
                              <span className="grid h-7 w-7 place-items-center rounded-full bg-[#f0440a] text-white shadow-sm transition-transform group-hover/vid:scale-110">
                                <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                              </span>
                            </span>
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="line-clamp-1 font-semibold text-slate-900 transition-colors group-hover/vid:text-[#f0440a]">
                              {video.title}
                            </p>
                            <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-400">
                              {video.description ||
                                video.videoMeta?.originalName ||
                                `Lesson ${video.number}`}
                            </p>
                          </div>
                        </button>
                      </td>

                      {/* Chapter */}
                      <td className="px-4 py-4">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                            Ch {video.chapterNumber}
                          </span>
                          <span className="line-clamp-1 max-w-[200px]">
                            {video.chapterTitle}
                          </span>
                        </span>
                      </td>

                      {/* Duration & Format */}
                      <td className="px-4 py-4 text-xs text-slate-600">
                        <div className="inline-flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-slate-400" />
                          <span className="font-medium">{video.duration}</span>
                          {video.videoMeta?.format && (
                            <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-500">
                              <Film className="h-2.5 w-2.5" />
                              {video.videoMeta.format}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Approval Status */}
                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                        {isRejected && video.rejectionReason && (
                          <p
                            title={video.rejectionReason}
                            className="mt-1 line-clamp-1 max-w-[200px] text-[11px] text-red-600"
                          >
                            {video.rejectionReason}
                          </p>
                        )}
                      </td>

                      {/* Actions: Approve / Reject in table itself */}
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {!isApproved && isUploaded && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                submitVideoStatusChange(video.id, "approved")
                              }
                              title="Approve video"
                              aria-label={`Approve ${video.title}`}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-2xl bg-emerald-500/15 px-2.5 py-2 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-500/25 disabled:cursor-not-allowed disabled:opacity-45"
                            >
                              <Check className="h-3.5 w-3.5" />
                              <span className="hidden sm:inline">Approve</span>
                            </button>
                          )}

                          {!isRejected && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => setRejectTarget(video)}
                              title="Reject video"
                              aria-label={`Reject ${video.title}`}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-2xl bg-red-500/15 px-2.5 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-500/25 disabled:cursor-not-allowed disabled:opacity-45"
                            >
                              <X className="h-3.5 w-3.5" />
                              <span className="hidden sm:inline">Reject</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Video Player Modal */}
      <CourseVideoModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        course={course}
        lessons={videos}
        activeLesson={activeVideo}
        onSelectLesson={setActiveVideo}
      />

      {/* Reject Reason Modal */}
      <RejectCourseModal
        open={Boolean(rejectTarget)}
        courseTitle={rejectTarget?.title}
        heading="Reject Lesson Video"
        confirmLabel="Reject Video"
        placeholder="Explain why this lesson video is being rejected (e.g. poor audio, unclear visuals, off-topic content)..."
        loading={rejectLoading}
        onClose={() => setRejectTarget(null)}
        onConfirm={handleConfirmReject}
      />
    </div>
  );
}
