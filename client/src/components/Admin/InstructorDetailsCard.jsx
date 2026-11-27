import React from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Mail,
  Phone,
  RefreshCw,
  User,
  XCircle,
} from "lucide-react";

const CUT_BOX =
  "[clip-path:polygon(8%_0,100%_0,100%_74%,92%_100%,0_100%,0_26%)]";

export default function InstructorDetailsCard({
  instructor,
  loading = false,
  actionLoading = false,
  onApprove,
  onReject,
  fallbackBackTo = "/admin/users",
}) {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-sm text-slate-400">
        <RefreshCw className="mb-2 h-6 w-6 animate-spin text-[#f0440a]" />
        Loading instructor profile...
      </div>
    );
  }

  if (!instructor) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center">
        <p className="text-sm font-medium text-slate-600">
          Instructor record not found.
        </p>
        <Link
          to={fallbackBackTo}
          className={`mt-4 inline-flex items-center gap-1.5 bg-[#f0440a] px-4 py-2 text-xs font-bold text-white ${CUT_BOX}`}
        >
          Return to Users
        </Link>
      </div>
    );
  }

  const profile = instructor.profile || {};
  const fullName =
    `${profile.firstName || ""} ${profile.lastName || ""}`.trim() ||
    "Instructor Details";

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Profile & Actions */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
        <div className="flex items-start gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-tr from-indigo-400 to-indigo-500 text-white shadow-sm">
            {profile.avatar ? (
              <img
                src={profile.avatar}
                alt={fullName}
                className="h-full w-full object-cover"
              />
            ) : (
              <User className="h-7 w-7" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h1 className="text-xl font-bold text-slate-900">{fullName}</h1>
            <p className="mt-0.5 text-xs font-medium text-slate-500">
              {profile.subjectSpecialization || "Instructor Candidate"}
            </p>

            <div className="mt-3">
              {instructor.approvalStatus === "pending" && (
                <span
                  className={`inline-flex items-center gap-1.5 bg-amber-500/15 px-3.5 py-1.5 text-xs font-bold text-amber-700 rounded-2xl`}
                >
                  <Clock className="h-3.5 w-3.5 text-amber-600" />
                  Pending
                </span>
              )}
              {instructor.approvalStatus === "approved" && (
                <span
                  className={`inline-flex items-center gap-1.5 bg-emerald-500/15 px-3.5 py-1.5 text-xs font-bold text-emerald-700 rounded-2xl `}
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Approved
                </span>
              )}
              {instructor.approvalStatus === "rejected" && (
                <span
                  className={`inline-flex items-center gap-1.5 bg-red-500/15 px-3.5 py-1.5 text-xs font-bold text-red-700 rounded-2xl `}
                >
                  <XCircle className="h-3.5 w-3.5 text-red-600" />
                  Rejected
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 space-y-3 border-t border-slate-200 pt-5 text-sm">
          <div className="flex items-center gap-3 text-slate-700">
            <Mail className="h-4 w-4 shrink-0 text-slate-400" />
            <span className="truncate">{instructor.email}</span>
          </div>
          <div className="flex items-center gap-3 text-slate-700">
            <Phone className="h-4 w-4 shrink-0 text-slate-400" />
            <span>{profile.phone || "No phone provided"}</span>
          </div>
          <div className="flex items-center gap-3 text-slate-700">
            <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
            <span>
              Registered{" "}
              {instructor.createdAt
                ? new Date(instructor.createdAt).toLocaleDateString()
                : "Recently"}
            </span>
          </div>
        </div>

        {(onApprove || onReject) && (
          <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-slate-200 pt-5">
            {onApprove && instructor.approvalStatus !== "approved" && (
              <button
                type="button"
                disabled={actionLoading}
                onClick={onApprove}
                className={`inline-flex cursor-pointer items-center gap-1.5 bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition-all hover:bg-emerald-700 disabled:opacity-50 rounded-2xl`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Approve Instructor
              </button>
            )}
            {onReject && instructor.approvalStatus !== "rejected" && (
              <button
                type="button"
                disabled={actionLoading}
                onClick={onReject}
                className={`inline-flex cursor-pointer items-center gap-1.5 bg-red-500/15 px-4 py-2 text-xs font-bold text-red-700 transition-all hover:bg-red-500/25 disabled:opacity-50 rounded-2xl`}
              >
                <XCircle className="h-3.5 w-3.5" />
                Reject Instructor
              </button>
            )}
          </div>
        )}
      </div>

      {/* Right: Teaching & Credential Summary */}
      <div className="space-y-4 lg:col-span-7">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Specialization
            </p>
            <p className="mt-2 flex items-center gap-2 text-base font-bold text-slate-900">
              <BookOpen className="h-4 w-4 text-[#f0440a]" />
              {profile.subjectSpecialization || "General Curriculum"}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Courses Overview
            </p>
            <p className="mt-2 text-base font-bold text-slate-900">
              <span className="text-emerald-600">12</span> / 20 Approved
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            Verification Notes
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {profile.bio ||
              "Instructor credentials and teaching profile are ready for administrative review. Approving grants immediate access to the Learnix Instructor Studio."}
          </p>
        </div>
      </div>
    </div>
  );
}
