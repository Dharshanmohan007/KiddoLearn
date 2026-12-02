import React from "react";
import {
  BookOpen,
  CheckCircle2,
  LogIn,
  ShoppingBag,
  UserCheck,
} from "lucide-react";

export default function UserActivityTab({ student, transactions = [] }) {
  const txActivities = transactions.map((tx) => {
    const isCourse = tx.itemType === "course";
    const courseName = tx.course?.heading || "Course";
    const lessonName = tx.lesson?.heading || "Chapter";
    return {
      id: `tx-${tx._id}`,
      icon: isCourse ? ShoppingBag : BookOpen,
      title: isCourse ? "Purchased full course" : "Unlocked single chapter",
      description: isCourse
        ? `${courseName} • Paid ₹${tx.amount} (${tx.paymentMethod || "Online"})`
        : `${lessonName} (${courseName}) • Paid ₹${tx.amount} (${tx.paymentMethod || "Online"})`,
      time: tx.paidAt
        ? new Date(tx.paidAt).toLocaleString()
        : new Date(tx.createdAt).toLocaleString(),
    };
  });

  const activities = [
    {
      id: "u-act-login",
      icon: LogIn,
      title: "Last logged in",
      description: student?.lastLogin
        ? "Signed in to Learnix student portal"
        : "No login recorded yet",
      time: student?.lastLogin
        ? new Date(student.lastLogin).toLocaleString()
        : "—",
    },
    ...txActivities,
    {
      id: "u-act-joined",
      icon: student?.isActive !== false ? UserCheck : CheckCircle2,
      title: "Student account registered",
      description: `Account created with ${student?.email || "verified email"}`,
      time: student?.createdAt
        ? new Date(student.createdAt).toLocaleDateString()
        : "Recently",
    },
  ];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#f0440a]">
          / Student Activity /
        </p>
        <h2 className="headfont mt-1 text-lg font-bold text-slate-900 sm:text-xl">
          Recent account & purchase activity
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Course purchases, chapter unlocks, login sessions and account milestones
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
