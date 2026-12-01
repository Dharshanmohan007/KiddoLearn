import React from "react";
import {
  CheckCircle2,
  CreditCard,
  FileEdit,
  Send,
  ShieldCheck,
} from "lucide-react";

const DEFAULT_ACTIVITIES = [
  {
    id: "act-1",
    icon: Send,
    title: "Course submitted for review",
    description: "Submitted new chapter updates and syllabus PDF for admin approval",
    time: "Today, 10:42 AM",
  },
  {
    id: "act-2",
    icon: FileEdit,
    title: "Course content updated",
    description: "Uploaded Chapter 02 practice worksheet & answer key",
    time: "Yesterday, 2:15 PM",
  },
  {
    id: "act-3",
    icon: CreditCard,
    title: "Payout processed",
    description: "Monthly instructor earnings settled to verified bank account",
    time: "2 days ago",
  },
  {
    id: "act-4",
    icon: ShieldCheck,
    title: "Profile verification renewed",
    description: "Identity, phone, and tax details verified by admin team",
    time: "5 days ago",
  },
];

export default function InstructorActivityTab({ instructor }) {
  const statusEvent =
    instructor?.approvalStatus === "approved" || instructor?.isApproved
      ? {
          id: "act-status",
          icon: CheckCircle2,
          title: "Instructor account approved",
          description: "Verified to publish courses and receive chapter payouts",
          time: instructor?.createdAt
            ? new Date(instructor.createdAt).toLocaleDateString()
            : "Recently",
        }
      : null;

  const activities = statusEvent
    ? [...DEFAULT_ACTIVITIES, statusEvent]
    : DEFAULT_ACTIVITIES;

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
          Administrative, publishing and profile events for this instructor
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
