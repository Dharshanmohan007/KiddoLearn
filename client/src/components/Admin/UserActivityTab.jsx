import React from "react";
import {
  Award,
  BookOpen,
  CheckCircle2,
  LogIn,
  ShoppingBag,
  UserCheck,
} from "lucide-react";

export default function UserActivityTab({ student, courses = [] }) {
  const firstCourse = courses[0];
  const secondCourse = courses[1];

  const activities = [
    {
      id: "u-act-login",
      icon: LogIn,
      title: "Last logged in",
      description: student?.lastLogin
        ? "Signed in to Learnix student portal from web browser"
        : "Recent session active on Learnix student portal",
      time: student?.lastLogin
        ? new Date(student.lastLogin).toLocaleString()
        : "Today, 09:15 AM",
    },
    {
      id: "u-act-buy-1",
      icon: ShoppingBag,
      title: "Purchased full course",
      description: firstCourse
        ? `${firstCourse.title} • Paid ${firstCourse.price}`
        : "Foundational Maths & Mental Arithmetic • Paid ₹499",
      time: "2 days ago",
    },
    {
      id: "u-act-buy-2",
      icon: BookOpen,
      title: "Unlocked single chapter",
      description: secondCourse
        ? `Chapter 01 & 02 of ${secondCourse.title} • Paid ₹199`
        : "Chapter 01 of Science Explorers • Paid ₹199",
      time: "5 days ago",
    },
    {
      id: "u-act-quiz",
      icon: Award,
      title: "Completed chapter assessment",
      description: "Scored 92% in Chapter 01 Practice Quiz & earned completion badge",
      time: "1 week ago",
    },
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
          Course purchases, chapter unlocks, login sessions and learning milestones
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
