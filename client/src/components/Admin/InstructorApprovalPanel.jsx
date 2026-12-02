import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  CheckCircle2,
  XCircle,
  Clock,
  RefreshCw,
  Search,
  Eye,
  User,
  Check,
  X,
  ArrowUpRight,
  LayoutGrid,
  Table2,
} from "lucide-react";

const CUT_BOX =
  "[clip-path:polygon(8%_0,100%_0,100%_74%,92%_100%,0_100%,0_26%)]";

const CUTOUT_FILLET = {
  background:
    "radial-gradient(circle 16px at 0 0, transparent 15.5px, var(--app-surface, #ffffff) 16px)",
};

const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:9005/api";

export const InstructorApprovalPanel = () => {
  const navigate = useNavigate();
  const [instructors, setInstructors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [message, setMessage] = useState("");
  const [filter, setFilter] = useState("all"); // 'all' | 'pending' | 'approved' | 'rejected'
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState(() =>
    typeof window !== "undefined" &&
    window.matchMedia("(min-width: 1024px)").matches
      ? "table"
      : "grid",
  );

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = (e) => setViewMode(e.matches ? "table" : "grid");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Direct API call: Fetch instructors
  const fetchInstructors = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("kiddo_key");
      const res = await fetch(`${API_URL}/auth/instructors`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setInstructors(data.instructors || []);
      }
    } catch (err) {
      console.error("Failed to load instructors:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInstructors();
  }, [fetchInstructors]);

  // Direct API call: Approve or Reject Instructor
  const handleApprovalAction = async (id, action) => {
    setActionLoadingId(id);
    setMessage("");
    try {
      const token = localStorage.getItem("kiddo_key");
      const res = await fetch(`${API_URL}/auth/instructors/${id}/approve`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ action }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to update instructor status");
      }

      const actionMsg = `Instructor was successfully ${
        action === "approve" ? "Approved" : "Rejected"
      }!`;
      setMessage(actionMsg);
      if (action === "approve") {
        toast.success(actionMsg);
      } else {
        toast.warn(actionMsg);
      }

      // Update local state immediately
      setInstructors((prev) =>
        prev.map((inst) =>
          inst.id === id
            ? {
                ...inst,
                isApproved: action === "approve",
                approvalStatus: action === "approve" ? "approved" : "rejected",
              }
            : inst,
        ),
      );
    } catch (err) {
      const errText = `Error: ${err.message || "Failed to update instructor status"}`;
      setMessage(errText);
      toast.error(errText);
    } finally {
      setActionLoadingId(null);
    }
  };

  const statusCounts = {
    all: instructors.length,
    pending: instructors.filter((inst) => inst.approvalStatus === "pending")
      .length,
    approved: instructors.filter((inst) => inst.approvalStatus === "approved")
      .length,
    rejected: instructors.filter((inst) => inst.approvalStatus === "rejected")
      .length,
  };

  // Filtered instructors
  const filteredInstructors = instructors.filter((inst) => {
    const matchesFilter =
      filter === "all" ||
      (filter === "pending" && inst.approvalStatus === "pending") ||
      (filter === "approved" && inst.approvalStatus === "approved") ||
      (filter === "rejected" && inst.approvalStatus === "rejected");

    const name = `${inst.profile?.firstName || ""} ${
      inst.profile?.lastName || ""
    }`.toLowerCase();
    const email = (inst.email || "").toLowerCase();
    const spec = (inst.profile?.subjectSpecialization || "").toLowerCase();
    const matchesSearch =
      name.includes(searchQuery.toLowerCase()) ||
      email.includes(searchQuery.toLowerCase()) ||
      spec.includes(searchQuery.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  return (
    <div className="flex h-full flex-col">
      {/* Instructors Approval Panel Table Container */}
      <div className="flex flex-1 flex-col overflow-hidden bg-white">
        {/* Table Toolbar */}
        <div className="flex flex-col gap-4 border-b border-slate-200 p-5 sm:p-6">
          {/* Row 1: Title (left) & Refresh (right) */}
          <div className="flex flex-wrap items-start justify-between gap-4 sm:items-center">
            <div>
              <div className="flex items-center gap-2 ">
                <h2 className="text-lg headfont font-bold tracking-tight text-slate-900">
                  Instructor Management
                </h2>
                {/* Refresh Button */}
                <button
                  onClick={fetchInstructors}
                  disabled={loading}
                  title="Refresh instructors list"
                  className="inline-flex p-2 shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-white  text-xs font-semibold text-slate-600 transition-all hover:bg-slate-50 active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
                  />
                </button>
              </div>
              <p className="mt-1 text-sm text-slate-500 hidden lg:block">
                Review teacher credentials and approve access to platform
                teaching tools.
              </p>
            </div>
          </div>

          {/* Row 2: Search (left) & Status Filter Tabs (right) */}
          <div className="flex w-full flex-col justify-between gap-3 md:flex-row md:items-center">
            {/* Search Bar */}
            <div className="relative min-w-0 flex-1 md:max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search instructor or subject..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-[#f0440a] focus:bg-white"
              />
            </div>

            {/* Status Filter Buttons + Grid/Table Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 sm:justify-end">
              <div className="flex max-w-full items-center overflow-x-auto rounded-lg bg-slate-100 p-1">
                {["all", "pending", "approved", "rejected"].map((opt) => (
                  <button
                    key={opt}
                    onClick={() => setFilter(opt)}
                    className={`inline-flex shrink-0 items-center gap-1.5 px-2.5 py-1.5 sm:px-3 rounded-lg text-xs font-bold capitalize transition-all cursor-pointer ${
                      filter === opt
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    <span>{opt}</span>
                    <span
                      className={`inline-flex h-4 min-w-4 items-center justify-center rounded px-1 text-[10px] font-bold ${
                        filter === opt
                          ? "bg-indigo-50 text-[#f0440a]"
                          : "bg-slate-200/80 text-slate-600"
                      }`}
                    >
                      {statusCounts[opt]}
                    </span>
                  </button>
                ))}
              </div>

              {/* Grid / Table View Toggle */}
              <div
                className="flex items-center rounded-lg bg-slate-100 p-1 hidden lg:block"
                role="group"
                aria-label="View mode"
              >
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  title="Grid view"
                  aria-label="Grid view"
                  aria-pressed={viewMode === "grid"}
                  className={`inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md transition-all ${
                    viewMode === "grid"
                      ? "bg-white text-[#f0440a] shadow-sm"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("table")}
                  title="Table view"
                  aria-label="Table view"
                  aria-pressed={viewMode === "table"}
                  className={`inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md transition-all ${
                    viewMode === "table"
                      ? "bg-white text-[#f0440a] shadow-sm"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  <Table2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Content: Grid (default < lg) or Table (default lg+) */}
        <div className="flex-1 overflow-auto">
          {viewMode === "grid" ? (
            loading ? (
              <div className="py-12 text-center text-sm text-slate-400">
                <RefreshCw className="mx-auto mb-2 h-6 w-6 animate-spin text-sky-500" />
                Loading instructor directory...
              </div>
            ) : filteredInstructors.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-500">
                No instructors match the selected filter.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-6 xl:grid-cols-3">
                {filteredInstructors.map((inst) => {
                  const profile = inst.profile || {};
                  const isPending = inst.approvalStatus === "pending";
                  const isApproved = inst.approvalStatus === "approved";
                  const isRejected = inst.approvalStatus === "rejected";

                  return (
                    <div
                      key={inst.id}
                      className="relative flex flex-col justify-between overflow-hidden rounded-2xl bg-gray-50 p-4 transition-colors"
                    >
                      {/* Card Top: Avatar, Name & Status */}
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-400 to-indigo-500 text-sm font-black text-white shadow-xs">
                            {profile.avatar ? (
                              <img
                                src={profile.avatar}
                                alt="Instructor"
                                className="h-full w-full rounded-xl object-cover"
                              />
                            ) : (
                              <User className="h-5 w-5" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-900">
                              {profile.firstName} {profile.lastName}
                            </p>
                            <p className="truncate text-xs text-slate-500">
                              {inst.email}
                            </p>
                            <p className="truncate text-xs text-slate-500">
                              {profile.phone || "No phone provided"}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${
                            isPending
                              ? "text-amber-700 bg-amber-50"
                              : isApproved
                                ? "text-emerald-700 bg-emerald-50"
                                : "text-red-700 bg-red-50"
                          }`}
                        >
                          {isPending
                            ? "Pending"
                            : isApproved
                              ? "Approved"
                              : "Rejected"}
                        </span>
                      </div>

                      {/* Card Meta */}
                      <div className="mt-4 grid grid-cols-2 gap-2  py-3 text-xs">
                        <div>
                          <p className="text-[11px] text-slate-400">Registered On</p>
                          <p className="mt-0.5 truncate font-medium text-slate-700">
                             {inst.createdAt
                            ? new Date(inst.createdAt).toLocaleDateString()
                            : "Recent"}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] text-slate-400">Courses</p>
                          <p className="mt-0.5 font-semibold text-slate-700">
                            <span className="text-green-700">12</span>/20{" "}
                            <span className="text-[11px] font-normal text-emerald-600">
                              Approved
                            </span>
                          </p>
                        </div>
                      </div>

                      {/* Card Footer: Approve & Reject on left, curved detail cutout on bottom-right */}
                      <div className="mt-4 flex items-center gap-2 pr-20">
                        {(!isApproved || isRejected) && (
                          <button
                            type="button"
                            onClick={() =>
                              handleApprovalAction(inst.id, "approve")
                            }
                            disabled={actionLoadingId === inst.id}
                            title="Approve instructor"
                            aria-label={`Approve ${profile.firstName || "instructor"}`}
                            className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-2xl bg-emerald-500/15 px-3 py-1.5 text-emerald-700 transition-colors hover:bg-emerald-500/25 disabled:opacity-50"
                          >
                            <Check className="h-3.5 w-3.5" />
                            <span className="text-xs font-semibold">Approve</span>
                          </button>
                        )}

                        {(!isRejected || isApproved) && (
                          <button
                            type="button"
                            onClick={() =>
                              handleApprovalAction(inst.id, "reject")
                            }
                            disabled={actionLoadingId === inst.id}
                            title="Reject instructor"
                            aria-label={`Reject ${profile.firstName || "instructor"}`}
                            className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-2xl bg-red-500/15 px-3 py-1.5 text-red-700 transition-colors hover:bg-red-500/25 disabled:opacity-50"
                          >
                            <X className="h-3.5 w-3.5" />
                            <span className="text-xs font-semibold">Reject</span>
                          </button>
                        )}
                      </div>

                      {/* Bottom-right concave curved cutout matching Courses card with rotating badge */}
                      <div className="absolute bottom-0 right-0 z-10 flex h-[72px] w-[72px] items-center justify-center rounded-tl-[32px] bg-white pl-1.5 pt-1.5">
                        <span
                          aria-hidden="true"
                          style={CUTOUT_FILLET}
                          className="pointer-events-none absolute bottom-full right-0 h-[16px] w-[16px]"
                        />
                        <span
                          aria-hidden="true"
                          style={CUTOUT_FILLET}
                          className="pointer-events-none absolute bottom-0 right-full h-[16px] w-[16px]"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/admin/users/${inst.id}`, {
                              state: { instructor: inst },
                            })
                          }
                          title="View instructor details"
                          aria-label={`View details for ${profile.firstName || "instructor"}`}
                          className="group/badge relative flex h-[58px] w-[58px] shrink-0 cursor-pointer items-center justify-center rounded-full"
                        >
                          <svg
                            viewBox="0 0 100 100"
                            className="h-full w-full animate-[spin_14s_linear_infinite] text-slate-700/70 transition-colors group-hover/badge:text-[#f0440a]"
                            aria-hidden="true"
                          >
                            <defs>
                              <path
                                id={`inst-circle-path-${inst.id}`}
                                d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
                              />
                            </defs>
                            <circle
                              cx="50"
                              cy="50"
                              r="46"
                              fill="none"
                              stroke="currentColor"
                              strokeOpacity="0.18"
                              strokeWidth="1"
                            />
                            <text className="fill-current text-[9.5px] font-semibold uppercase tracking-[0.2em]">
                              <textPath
                                href={`#inst-circle-path-${inst.id}`}
                                startOffset="0%"
                              >
                                • VIEW PROFILE • DETAILS
                              </textPath>
                            </text>
                          </svg>

                          <span className="absolute grid h-8 w-8 place-items-center rounded-full bg-[#f0440a] text-white shadow-[0_6px_16px_rgba(240,68,10,0.4)] transition-transform duration-300 group-hover/badge:scale-110 group-hover/badge:bg-slate-900">
                            <ArrowUpRight className="h-4 w-4" />
                          </span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap">
                  <th className="py-3.5 px-5">Instructor</th>
                  <th className="py-3.5 px-4">Contact Info</th>
                  <th className="py-3.5 px-4">Courses</th>
                  <th className="py-3.5 px-4">Registered Date</th>
                  <th className="py-3.5 px-4">Approval Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {loading ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-12 text-center text-slate-400"
                    >
                      <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-sky-500" />
                      Loading instructor directory...
                    </td>
                  </tr>
                ) : filteredInstructors.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-12 text-center text-slate-500"
                    >
                      No instructors match the selected filter.
                    </td>
                  </tr>
                ) : (
                  filteredInstructors.map((inst) => {
                    const profile = inst.profile || {};
                    const isPending = inst.approvalStatus === "pending";
                    const isApproved = inst.approvalStatus === "approved";
                    const isRejected = inst.approvalStatus === "rejected";

                    return (
                      <tr key={inst.id} className="transition-colors ">
                        {/* Name & Avatar */}
                        <td className="py-4 px-5">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-400 to-indigo-500 text-white font-black text-sm flex items-center justify-center shrink-0 shadow-xs">
                              {profile.avatar ? (
                                <img
                                  src={profile.avatar}
                                  alt="Instructor"
                                  className="w-full h-full object-cover rounded-xl"
                                />
                              ) : (
                                <User className="w-5 h-5" />
                              )}
                            </div>
                            <div>
                              <p className="font-semibold text-slate-900">
                                {profile.firstName} {profile.lastName}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Contact */}
                        <td className="py-4 px-4">
                          <p className="font-semibold text-slate-700">
                            {inst.email}
                          </p>
                          <p className="text-slate-400 text-[11px]">
                            {profile.phone || "No phone provided"}
                          </p>
                        </td>

                        {/* Specialization */}
                        <td className="py-4 px-4">
                          <p className="font-semibold text-slate-700 text-center">
                            <span className="text-green-700">
                              {inst.approvedCourses ?? 0}
                            </span>
                            /{inst.totalCourses ?? 0}
                          </p>
                          <p className="text-slate-400 text-[11px] text-center">
                            <span className="text-emerald-600">Approved</span>
                            /Total
                          </p>
                        </td>

                        {/* Date */}
                        <td className="py-4 px-4 text-slate-500">
                          {inst.createdAt
                            ? new Date(inst.createdAt).toLocaleDateString()
                            : "Recent"}
                        </td>

                        {/* Approval Status Badge (boxy style) */}
                        <td className="py-4 px-4">
                          {isPending && (
                            <span
                              className={`  text-xs font-bold text-amber-700 `}
                            >
                              Pending
                            </span>
                          )}
                          {isApproved && (
                            <span
                              className={` text-xs font-bold text-emerald-700 `}
                            >
                              Approved
                            </span>
                          )}
                          {isRejected && (
                            <span className={`text-xs font-bold text-red-700 `}>
                              Rejected
                            </span>
                          )}
                        </td>

                        {/* Action Buttons (uniform rounded-2xl icon buttons) */}
                        <td className="py-4 px-5 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {(!isApproved || isRejected) && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleApprovalAction(inst.id, "approve")
                                }
                                disabled={actionLoadingId === inst.id}
                                title="Approve instructor"
                                aria-label={`Approve ${profile.firstName || "instructor"}`}
                                className="inline-flex p-2 cursor-pointer items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-700 transition-colors hover:bg-emerald-500/25 disabled:opacity-50"
                              >
                                <Check className="h-4 w-4" />
                              </button>
                            )}

                            {(!isRejected || isApproved) && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleApprovalAction(inst.id, "reject")
                                }
                                disabled={actionLoadingId === inst.id}
                                title="Reject instructor"
                                aria-label={`Reject ${profile.firstName || "instructor"}`}
                                className="inline-flex p-2 cursor-pointer items-center justify-center rounded-2xl bg-red-500/15 text-red-700 transition-colors hover:bg-red-500/25 disabled:opacity-50"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() =>
                                navigate(`/admin/users/${inst.id}`, {
                                  state: { instructor: inst },
                                })
                              }
                              title="View instructor details"
                              aria-label={`View details for ${profile.firstName || "instructor"}`}
                              className="inline-flex p-2 cursor-pointer items-center justify-center rounded-2xl  transition-colors bg-indigo-50 text-[#f0440a] hover:bg-indigo-100 hover:text-[#f0440a]"
                            >
                              <ArrowUpRight className="h-4 w-4" />
                            </button>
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
      </div>
    </div>
  );
};

export default InstructorApprovalPanel;
