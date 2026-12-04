import { useEffect } from "react";
import { Play, X } from "lucide-react";
import CustomCourseVideoPlayer from "../User/CustomCourseVideoPlayer";
import LessonVideoPlayer from "../User/LessonVideoPlayer";
import { getLessonVideoUrl } from "../../services/instructorCourseService";
import { getSampleLessonVideoUrl } from "../../services/learningService";
import { isPrivateLessonVideo } from "../../services/lessonVideoService";

const SAMPLE_VIDEO_URL = "https://www.w3schools.com/html/mov_bbb.mp4";

export default function CourseVideoModal({
  open,
  onClose,
  course,
  lessons = [],
  activeLesson,
  onSelectLesson,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open || !course) return null;

  const currentLesson = activeLesson ||
    lessons[0] || {
      id: "intro",
      title: "Course Introduction & Overview",
      duration: "02:30",
    };

  const usePrivatePlayer = isPrivateLessonVideo(currentLesson, course);
  const resolvedVideoUrl = usePrivatePlayer
    ? ""
    : getLessonVideoUrl(currentLesson) ||
      getSampleLessonVideoUrl(currentLesson, 0, course);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={`Course preview: ${course.title}`}
    >
      {/* Backdrop click to close */}
      <button
        type="button"
        aria-label="Close video preview"
        onClick={onClose}
        className="fixed inset-0 cursor-default"
      />

      {/* Modal Container matching Image 7 in Learnix #0a0605 + #ff5a2a palette */}
      <div className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0a0605] text-white shadow-2xl">
        {/* Header */}
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-white/10 px-5 py-3.5 sm:px-6">
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-[#ff5a2a]">
              {currentLesson.id === "intro"
                ? "Course Preview"
                : `${course.title}${
                    currentLesson.chapterNumber
                      ? ` • Chapter ${currentLesson.chapterNumber}`
                      : ""
                  }${
                    currentLesson.number
                      ? ` • Lesson ${currentLesson.number}`
                      : ""
                  }`}
            </p>
            <h2 className="mt-0.5 truncate text-base font-bold text-white sm:text-lg">
              {currentLesson.id === "intro"
                ? course.title
                : currentLesson.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white/80 transition-colors hover:bg-[#ff5a2a] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Video Player */}
        <div className="bg-black px-5 pt-4 sm:px-6">
          {usePrivatePlayer ? (
            <LessonVideoPlayer
              videoId={currentLesson.id || currentLesson._id}
              title={currentLesson.title}
              poster={course?.image}
            />
          ) : (
            <CustomCourseVideoPlayer
              course={course}
              courseId={course.id}
              lesson={currentLesson}
              videoUrl={resolvedVideoUrl}
              poster={course.image}
            />
          )}
        </div>

        {/* Sample / Preview Lessons List */}
        {lessons.length > 0 && (
          <div className="flex min-h-0 flex-1 flex-col px-5 py-4 sm:px-6">
            <p className="shrink-0 text-xs font-semibold uppercase tracking-wider text-white/60">
              Preview Videos ({lessons.length})
            </p>

            <ul className="mt-2.5 min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-1">
              {lessons.map((lesson) => {
                const isSelected = lesson.id === currentLesson.id;
                return (
                  <li key={lesson.id}>
                    <button
                      type="button"
                      onClick={() => onSelectLesson?.(lesson)}
                      className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-xs transition-colors ${
                        isSelected
                          ? "bg-[#ff5a2a]/20 text-white ring-1 ring-[#ff5a2a]/50"
                          : "bg-white/5 text-white/75 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${
                            isSelected
                              ? "bg-[#ff5a2a] text-white"
                              : "bg-white/10 text-white/75"
                          }`}
                        >
                          <Play className="h-3 w-3 fill-current" />
                        </span>
                        {lesson.chapterNumber && lesson.number && (
                          <span className="shrink-0 rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-white/80">
                            Ch {lesson.chapterNumber} • L{lesson.number}
                          </span>
                        )}
                        <span className="truncate font-medium">
                          {lesson.title}
                        </span>
                      </span>
                      <span className="shrink-0 text-[11px] text-white/55">
                        {lesson.duration}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
