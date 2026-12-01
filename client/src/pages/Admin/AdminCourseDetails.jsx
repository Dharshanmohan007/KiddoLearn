import { useState } from "react";
import { useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Film,
  Globe,
  Link2,
  Star,
  User,
  Users,
  XCircle,
} from "lucide-react";
import Breadcrumbs from "../../components/common/Breadcrumbs";
import {
  getAdminCourseById,
  getLessonVideoUrl,
  updateAdminCourseStatus,
} from "../../services/instructorCourseService";

const CUT_BOX =
  "[clip-path:polygon(8%_0,100%_0,100%_74%,92%_100%,0_100%,0_26%)]";

export default function AdminCourseDetails({ courseId }) {
  const location = useLocation();
  const initialCourse =
    getAdminCourseById(courseId) ||
    location.state?.course ||
    null;

  const [course, setCourse] = useState(initialCourse);

  const handleStatusChange = (nextStatus) => {
    if (!course) return;
    const updatedList = updateAdminCourseStatus(course.id, nextStatus);
    const updatedCourse =
      updatedList.find((c) => String(c.id) === String(course.id)) || {
        ...course,
        status: nextStatus,
      };
    setCourse(updatedCourse);
    if (nextStatus === "approved") {
      toast.success(
        "Course approved! Instructor can now upload lessons and videos."
      );
    } else {
      toast.warn("Course rejected!");
    }
  };

  const introVideoSrc = getLessonVideoUrl(course?.introVideo);

  return (
    <div className="space-y-6 p-5 sm:p-7">
      <Breadcrumbs
        items={[
          { label: "Home", to: "/admin" },
          { label: "Courses", to: "/admin/courses" },
          { label: course?.title || "Course Details" },
        ]}
        backTo="/admin/courses"
        backLabel="Back to Courses"
      />

      {!course ? (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">
          Course record not found.
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Thumbnail & Actions */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-slate-100">
              <img
                src={course.image}
                alt={course.title}
                className="h-full w-full object-cover"
              />
              <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-0.5 text-xs font-semibold text-slate-900 shadow-xs">
                {course.grade}
              </span>
            </div>

            <h1 className="mt-4 text-xl font-bold text-slate-900">
              {course.title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {course.description}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              {course.status === "pending" && (
                <span
                  className={`inline-flex items-center gap-1.5 bg-amber-500/15 px-3.5 py-1.5 text-xs font-bold text-amber-700 ${CUT_BOX}`}
                >
                  <Clock className="h-3.5 w-3.5 text-amber-600" />
                  Pending
                </span>
              )}
              {course.status === "approved" && (
                <span
                  className={`inline-flex items-center gap-1.5 bg-emerald-500/15 px-3.5 py-1.5 text-xs font-bold text-emerald-700 ${CUT_BOX}`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Approved
                </span>
              )}
              {course.status === "rejected" && (
                <span
                  className={`inline-flex items-center gap-1.5 bg-red-500/15 px-3.5 py-1.5 text-xs font-bold text-red-700 ${CUT_BOX}`}
                >
                  <XCircle className="h-3.5 w-3.5 text-red-600" />
                  Rejected
                </span>
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-slate-200 pt-5">
              {course.status !== "approved" && (
                <button
                  type="button"
                  onClick={() => handleStatusChange("approved")}
                  className={`inline-flex cursor-pointer items-center gap-1.5 bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition-all hover:bg-emerald-700 ${CUT_BOX}`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Approve Course
                </button>
              )}
              {course.status !== "rejected" && (
                <button
                  type="button"
                  onClick={() => handleStatusChange("rejected")}
                  className={`inline-flex cursor-pointer items-center gap-1.5 bg-red-500/15 px-4 py-2 text-xs font-bold text-red-700 transition-all hover:bg-red-500/25 ${CUT_BOX}`}
                >
                  <XCircle className="h-3.5 w-3.5" />
                  Reject Course
                </button>
              )}
            </div>
          </div>

          {/* Right: Metadata */}
          <div className="space-y-4 lg:col-span-7">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Course Fee
                </p>
                <p className="mt-2 text-lg font-bold text-slate-900">
                  {course.price}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Rating
                </p>
                <p className="mt-2 flex items-center gap-1.5 text-lg font-bold text-slate-900">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {course.rating}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Enrollments
                </p>
                <p className="mt-2 flex items-center gap-1.5 text-lg font-bold text-slate-900">
                  <Users className="h-4 w-4 text-[#f0440a]" />
                  {course.enrollments}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Course Metadata
              </h2>
              <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-3.5">
                  <dt className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-slate-400">
                    <User className="h-3.5 w-3.5" />
                    Instructor
                  </dt>
                  <dd className="mt-1 font-semibold text-slate-900">
                    {course.instructor}
                  </dd>
                  <dd className="text-xs text-slate-500">
                    {course.instructorEmail}
                  </dd>
                </div>
                <div className="rounded-xl bg-slate-50 p-3.5">
                  <dt className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-slate-400">
                    <BookOpen className="h-3.5 w-3.5" />
                    Target Standard
                  </dt>
                  <dd className="mt-1 font-semibold text-slate-900">
                    {course.grade}
                  </dd>
                </div>
                <div className="rounded-xl bg-slate-50 p-3.5 sm:col-span-2">
                  <dt className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-slate-400">
                    <Calendar className="h-3.5 w-3.5" />
                    Submitted On
                  </dt>
                  <dd className="mt-1 font-semibold text-slate-900">
                    {new Date(course.createdAt).toLocaleDateString()}
                  </dd>
                </div>
              </dl>

              {course.languages?.length > 0 && (
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                    <Globe className="h-3.5 w-3.5 text-[#f0440a]" />
                    Languages:
                  </span>
                  {course.languages.map((lang) => (
                    <span
                      key={lang}
                      className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-[#f0440a]"
                    >
                      {lang}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {(introVideoSrc || course.introVideo?.name) && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Introduction Video
                </h2>
                {introVideoSrc ? (
                  <video
                    src={introVideoSrc}
                    controls
                    className="mt-3 aspect-video w-full rounded-xl bg-black object-contain"
                  />
                ) : (
                  <div className="mt-3 flex items-center gap-3 rounded-xl bg-slate-50 p-4 text-xs text-slate-700">
                    <Film className="h-5 w-5 text-[#f0440a]" />
                    <span className="font-semibold">{course.introVideo.name}</span>
                    {course.introVideo.duration && (
                      <span className="text-slate-400">
                        • {course.introVideo.duration}
                      </span>
                    )}
                  </div>
                )}
              </div>
            )}

            {(course.whatYouWillLearn?.length > 0 ||
              course.courseIncludes?.length > 0 ||
              course.prerequisites?.length > 0 ||
              course.whoThisCourseIsFor?.length > 0) && (
              <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:grid-cols-2">
                {course.whatYouWillLearn?.length > 0 && (
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      What Students Will Learn
                    </h3>
                    <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                      {course.whatYouWillLearn.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f0440a]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {course.courseIncludes?.length > 0 && (
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Course Includes
                    </h3>
                    <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                      {course.courseIncludes.map((item, idx) => (
                        <li key={idx}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {course.prerequisites?.length > 0 && (
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Pre-requisites
                    </h3>
                    <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                      {course.prerequisites.map((item, idx) => (
                        <li key={idx}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {course.whoThisCourseIsFor?.length > 0 && (
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Target Audience
                    </h3>
                    <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                      {course.whoThisCourseIsFor.map((item, idx) => (
                        <li key={idx}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {(course.resources?.files?.length > 0 ||
              course.resources?.youtubeLinks?.length > 0 ||
              course.resources?.webLinks?.length > 0) && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Attached Resources
                </h2>
                <div className="mt-3 space-y-2 text-xs">
                  {course.resources.files?.map((file, idx) => (
                    <div
                      key={`f-${idx}`}
                      className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2"
                    >
                      <span className="inline-flex items-center gap-2 font-semibold text-slate-700">
                        <FileText className="h-3.5 w-3.5 text-[#f0440a]" />
                        {file.name}
                      </span>
                      <span className="text-slate-400">
                        {file.sizeLabel || ""}
                      </span>
                    </div>
                  ))}
                  {[
                    ...(course.resources.youtubeLinks || []),
                    ...(course.resources.webLinks || []),
                  ].map((url, idx) => (
                    <a
                      key={`u-${idx}`}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2 font-semibold text-[#f0440a] hover:bg-indigo-50"
                    >
                      <span className="inline-flex items-center gap-2 truncate">
                        <Link2 className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{url}</span>
                      </span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
