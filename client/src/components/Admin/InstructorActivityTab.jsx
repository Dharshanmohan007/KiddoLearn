import React from "react";
import {
  CheckCircle2,
  Clock,
  FileEdit,
  Send,
  ShieldCheck,
  XCircle,
} from "lucide-react";

export default function InstructorActivityTab({ instructor, courses = [] }) {
  const courseEvents = courses.map((course) => {
    const isApproved = course.status === "approved";
    const isRejected = course.status === "rejected";
    return {
      id: `course-${course.id}`,
      icon: isApproved ? CheckCircle2 : isRejected ? XCircle : Send,
      title: isApproved
        ? "Course approved for publishing"
        : isRejected
          ? "Course rejected during review"
          : "Course submitted for review",
      description: `${course.title} (${course.grade} • ${course.price})`,
      time: course.createdAt
        ? new Date(course.createdAt).toLocaleString()
        : "Recently",
    };
  });

  const statusEvent =
    instructor?.approvalStatus === "approved" || instructor?.isApproved
      ? {
          id: "act-status-approved",
          icon: ShieldCheck,
          title: "Instructor account verified & approved",
          description: "Approved to publish courses and receive split payouts",
          time: instructor?.createdAt
            ? new Date(instructor.createdAt).toLocaleDateString()
            : "Recently",
        }
      : instructor?.approvalStatus === "rejected"
        ? {
            id: "act-status-rejected",
            icon: XCircle,
            title: "Instructor application rejected",
            description: "Account access restricted by administrator",
            time: instructor?.createdAt
              ? new Date(instructor.createdAt).toLocaleDateString()
              : "Recently",
          }
        : {
            id: "act-status-pending",
            icon: Clock,
            title: "Instructor verification pending",
            description: "Awaiting admin approval to publish courses",
            time: instructor?.createdAt
              ? new Date(instructor.createdAt).toLocaleDateString()
              : "Recently",
          };

  const registeredEvent = {
    id: "act-registered",
    icon: FileEdit,
    title: "Instructor account registered",
    description: `Registered with ${instructor?.email || "verified email"}`,
    time: instructor?.createdAt
      ? new Date(instructor.createdAt).toLocaleDateString()
      : "Recently",
  };

  const activities = [...courseEvents, statusEvent, registeredEvent];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#f0440a]">
          / Audit Trail /
        </p>
        <h2 className="headfont mt-1 text-lg font-bold text-slate-900 sm:text-xl">
          Recent account activity
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Course submissions, moderation updates and profile events for this instructor
        </p>
      </div>

      <ul className="mt-5 divide-y divide-slate-100">
        {activities.map((item) => {
          const Icon = item.icon;
          return (
            <li
              key={item.id}
              className="flex flex-col gap-2 py-4 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-3.5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#f0440a]/10 text-[#f0440a]">
                  <Icon className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-bold text-slate-900 sm:text-sm">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {item.description}
                  </p>
                </div>
              </div>

              <span className="shrink-0 pl-12 text-[11px] font-medium text-slate-400 sm:pl-0">
                {item.time}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
