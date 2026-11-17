import React, { useState, useEffect, useCallback } from "react";
import { toast } from "react-toastify";
import {
  CheckCircle2,
  XCircle,
  Clock,
  RefreshCw,
  Search,
  AlertCircle,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:9005/api";

export const InstructorApprovalPanel = () => {
  const [instructors, setInstructors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [message, setMessage] = useState("");
  const [filter, setFilter] = useState("all"); // 'all' | 'pending' | 'approved' | 'rejected'
  const [searchQuery, setSearchQuery] = useState("");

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
            : inst
        )
      );
    } catch (err) {
      const errText = `Error: ${err.message || "Failed to update instructor status"}`;
      setMessage(errText);
      toast.error(errText);
    } finally {
      setActionLoadingId(null);
    }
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
    <div className="space-y-4">
      {/* Feedback Message */}
      {message && (
        <div className="p-4 rounded-xl bg-sky-50 border border-sky-200 text-sky-900 text-sm font-semibold flex items-center justify-between">
          <span>{message}</span>
          <button
            onClick={() => setMessage("")}
            className="text-xs text-sky-600 hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Instructors Approval Panel Table Container */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Table Toolbar */}
        <div className="p-5 border-b border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-black text-slate-800">
              Instructor Approval Management
            </h2>
            <p className="text-xs text-slate-500">
              Review teacher credentials and approve access to platform teaching tools.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            {/* Search Bar */}
            <div className="relative flex-1 md:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search instructor or subject..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-200 focus:border-sky-500"
              />
            </div>

            {/* Status Filter Buttons */}
            <div className="flex items-center p-1 bg-slate-100 rounded-xl">
              {["all", "pending", "approved", "rejected"].map((opt) => (
                <button
                  key={opt}
                  onClick={() => setFilter(opt)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-all cursor-pointer ${
                    filter === opt
                      ? "bg-white text-slate-800 shadow-xs"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>

            {/* Refresh Button */}
            <button
              onClick={fetchInstructors}
              disabled={loading}
              title="Refresh instructors list"
              className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 active:scale-95 transition-all text-slate-600 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                <th className="py-3.5 px-5">Instructor</th>
                <th className="py-3.5 px-4">Contact Info</th>
                <th className="py-3.5 px-4">Specialization</th>
                <th className="py-3.5 px-4">Registered Date</th>
                <th className="py-3.5 px-4">Approval Status</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-sky-500" />
                    Loading instructor directory...
                  </td>
                </tr>
              ) : filteredInstructors.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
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
                    <tr
                      key={inst.id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      {/* Name & Avatar */}
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-400 to-teal-500 text-white font-black text-sm flex items-center justify-center shrink-0 shadow-xs">
                            {profile.firstName
                              ? profile.firstName[0].toUpperCase()
                              : "T"}
                          </div>
                          <div>
                            <p className="font-bold text-slate-800 text-sm">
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
                        <span className="px-2.5 py-1 rounded-lg bg-sky-50 text-sky-800 font-semibold text-[11px] border border-sky-100 inline-block">
                          {profile.subjectSpecialization || "General K-12"}
                        </span>
                      </td>

                      {/* Date */}
                      <td className="py-4 px-4 text-slate-500">
                        {inst.createdAt
                          ? new Date(inst.createdAt).toLocaleDateString()
                          : "Recent"}
                      </td>

                      {/* Approval Status Badge */}
                      <td className="py-4 px-4">
                        {isPending && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
                            <Clock className="w-3 h-3 text-amber-600 animate-spin" />
                            Pending Approval
                          </span>
                        )}
                        {isApproved && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            Approved
                          </span>
                        )}
                        {isRejected && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-200">
                            <XCircle className="w-3 h-3 text-red-600" />
                            Rejected
                          </span>
                        )}
                      </td>

                      {/* Action Buttons */}
                      <td className="py-4 px-5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {(!isApproved || isRejected) && (
                            <button
                              onClick={() =>
                                handleApprovalAction(inst.id, "approve")
                              }
                              disabled={actionLoadingId === inst.id}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-700 text-white transition-all shadow-xs cursor-pointer disabled:opacity-50"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Approve</span>
                            </button>
                          )}

                          {(!isRejected || isApproved) && (
                            <button
                              onClick={() =>
                                handleApprovalAction(inst.id, "reject")
                              }
                              disabled={actionLoadingId === inst.id}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl font-bold text-xs bg-red-50 text-red-700 transition-all cursor-pointer disabled:opacity-50"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Reject</span>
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
        </div>
      </div>
    </div>
  );
};

export default InstructorApprovalPanel;
