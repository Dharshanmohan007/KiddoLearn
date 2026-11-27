import React from "react";
import { Link } from "react-router-dom";
import {
  Calendar,
  CheckCircle2,
  Clock,
  Mail,
  Phone,
  RefreshCw,
  ShieldAlert,
  User,
  XCircle,
} from "lucide-react";

const CUT_BOX =
  "[clip-path:polygon(8%_0,100%_0,100%_74%,92%_100%,0_100%,0_26%)]";

export default function UserDetailsCard({
  student,
  loading = false,
  actionLoading = false,
  onToggleAccess,
  fallbackBackTo = "/admin/user-management",
}) {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-sm text-slate-400">
        <RefreshCw className="mb-2 h-6 w-6 animate-spin text-[#f0440a]" />
        Loading user profile...
      </div>
    );
  }

  if (!student) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center">
        <p className="text-sm font-medium text-slate-600">
          User record not found.
        </p>
        <Link
          to={fallbackBackTo}
          className={`mt-4 inline-flex items-center gap-1.5 bg-[#f0440a] px-4 py-2 text-xs font-bold text-white ${CUT_BOX}`}
        >
          Return to User Management
        </Link>
      </div>
    );
  }

  const profile = student.profile || {};
  const isAllowed = student.isActive !== false;
  const fullName =
    `${profile.firstName || ""} ${profile.lastName || ""}`.trim() ||
    "Student Profile";

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Profile & Access Controls */}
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
              {profile.gradeLevel
                ? `Grade ${profile.gradeLevel} Learner`
                : "Student Account"}
            </p>

            <div className="mt-3">
              {isAllowed ? (
                <span
                  className={`inline-flex items-center gap-1.5 bg-emerald-500/15 px-3.5 py-1.5 text-xs font-bold text-emerald-700 ${CUT_BOX}`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Allowed
                </span>
              ) : (
                <span
                  className={`inline-flex items-center gap-1.5 bg-red-500/15 px-3.5 py-1.5 text-xs font-bold text-red-700 ${CUT_BOX}`}
                >
                  <XCircle className="h-3.5 w-3.5 text-red-600" />
                  Not Allowed
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 space-y-3 border-t border-slate-200 pt-5 text-sm">
          <div className="flex items-center gap-3 text-slate-700">
            <Mail className="h-4 w-4 shrink-0 text-slate-400" />
            <span className="truncate">{student.email}</span>
          </div>
          <div className="flex items-center gap-3 text-slate-700">
            <Phone className="h-4 w-4 shrink-0 text-slate-400" />
            <span>{profile.phone || "No phone provided"}</span>
          </div>
          <div className="flex items-center gap-3 text-slate-700">
            <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
            <span>
              Registered{" "}
              {student.createdAt
                ? new Date(student.createdAt).toLocaleDateString()
                : "Recently"}
            </span>
          </div>
          <div className="flex items-center gap-3 text-slate-700">
            <Clock className="h-4 w-4 shrink-0 text-slate-400" />
            <span>
              Last login:{" "}
              {student.lastLogin
                ? new Date(student.lastLogin).toLocaleString()
                : "No recorded login yet"}
            </span>
          </div>
        </div>

        {onToggleAccess && (
          <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-slate-200 pt-5">
            <button
              type="button"
              disabled={actionLoading}
              onClick={() => onToggleAccess(!isAllowed)}
              className={`inline-flex cursor-pointer items-center gap-1.5 px-4 py-2 text-xs font-bold transition-all disabled:opacity-50 ${CUT_BOX} ${
                isAllowed
                  ? "bg-red-500/15 text-red-700 hover:bg-red-500/25"
                  : "bg-emerald-600 text-white hover:bg-emerald-700"
              }`}
            >
              {isAllowed ? (
                <>
                  <XCircle className="h-3.5 w-3.5" />
                  Remove Access
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Allow Access
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Right: Account Access Summary */}
      <div className="space-y-4 lg:col-span-7">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            <ShieldAlert className="h-4 w-4 text-[#f0440a]" />
            Platform Access Control
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            {isAllowed
              ? "This student currently has active access to Learnix lessons, practice tests, and their learning dashboard. Removing access will immediately block sign-in and active API sessions."
              : "Platform access has been removed for this account. The user cannot log in or access student resources until access is restored."}
          </p>
        </div>
      </div>
    </div>
  );
}
