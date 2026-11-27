import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  ArrowUpRight,
  LayoutGrid,
  RefreshCw,
  Search,
  Table2,
  User,
} from "lucide-react";

const CUTOUT_FILLET = {
  background:
    "radial-gradient(circle 16px at 0 0, transparent 15.5px, var(--app-surface, #ffffff) 16px)",
};

const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:9005/api";

function AccessToggle({ checked, disabled, onToggle, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onToggle}
      className={`inline-flex cursor-pointer items-center gap-2 disabled:cursor-not-allowed disabled:opacity-50`}
    >
      <span
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
          checked ? "bg-emerald-500" : "bg-red-500/75"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
            checked ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </span>
      <span
        className={`text-xs font-bold whitespace-nowrap ${
          checked ? "text-emerald-700" : "text-red-700"
        }`}
      >
        {checked ? "Allowed" : "Not Allowed"}
      </span>
    </button>
  );
}

export const UserManagementPanel = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [filter, setFilter] = useState("all"); // 'all' | 'allowed' | 'not-allowed'
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState(() =>
    typeof window !== "undefined" &&
    window.matchMedia("(min-width: 1024px)").matches
      ? "table"
      : "grid"
  );

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = (e) => setViewMode(e.matches ? "table" : "grid");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("kiddo_key");
      const res = await fetch(`${API_URL}/auth/users`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setUsers(data.users || []);
      }
    } catch (err) {
      console.error("Failed to load users:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleToggleAccess = async (id, nextActive) => {
    setActionLoadingId(id);
    try {
      const token = localStorage.getItem("kiddo_key");
      const res = await fetch(`${API_URL}/auth/users/${id}/access`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isActive: nextActive }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to update user access");
      }

      setUsers((prev) =>
        prev.map((u) => (u.id === id ? { ...u, isActive: nextActive } : u))
      );

      if (nextActive) {
        toast.success("User access allowed!");
      } else {
        toast.warn("User access removed!");
      }
    } catch (err) {
      toast.error(err.message || "Failed to update user access");
    } finally {
      setActionLoadingId(null);
    }
  };

  const statusCounts = {
    all: users.length,
    allowed: users.filter((u) => u.isActive !== false).length,
    "not-allowed": users.filter((u) => u.isActive === false).length,
  };

  const filteredUsers = users.filter((u) => {
    const isAllowed = u.isActive !== false;
    const matchesFilter =
      filter === "all" ||
      (filter === "allowed" && isAllowed) ||
      (filter === "not-allowed" && !isAllowed);

    const name = `${u.profile?.firstName || ""} ${
      u.profile?.lastName || ""
    }`.toLowerCase();
    const email = (u.email || "").toLowerCase();
    const phone = (u.profile?.phone || "").toLowerCase();
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      name.includes(q) || email.includes(q) || phone.includes(q);

    return matchesFilter && matchesSearch;
  });

  const filterTabs = [
    { id: "all", label: "All" },
    { id: "allowed", label: "Allowed" },
    { id: "not-allowed", label: "Not Allowed" },
  ];

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-1 flex-col overflow-hidden bg-white">
        {/* Toolbar */}
        <div className="flex flex-col gap-4 border-b border-slate-200 p-5 sm:p-6">
          {/* Row 1: Title & Refresh */}
          <div className="flex flex-wrap items-start justify-between gap-4 sm:items-center">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg headfont font-bold tracking-tight text-slate-900">
                  User Management
                </h2>
                <button
                  onClick={fetchUsers}
                  disabled={loading}
                  title="Refresh users list"
                  className="inline-flex p-2 shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-white text-xs font-semibold text-slate-600 transition-all hover:bg-slate-50 active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
                  />
                </button>
              </div>
              <p className="mt-1 text-sm text-slate-500">
                Manage student accounts, platform access, and user details.
              </p>
            </div>
          </div>

          {/* Row 2: Search (left) & Status Tabs + Grid/Table Toggle (right) */}
          <div className="flex w-full flex-col justify-between gap-3 md:flex-row md:items-center">
            <div className="relative min-w-0 flex-1 md:max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search student name, email, or phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-[#f0440a] focus:bg-white"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 sm:justify-end">
              <div className="flex max-w-full items-center overflow-x-auto rounded-lg bg-slate-100 p-1">
                {filterTabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setFilter(tab.id)}
                    className={`inline-flex shrink-0 items-center gap-1.5 px-2.5 py-1.5 sm:px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      filter === tab.id
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`inline-flex h-4 min-w-4 items-center justify-center rounded px-1 text-[10px] font-bold ${
                        filter === tab.id
                          ? "bg-indigo-50 text-[#f0440a]"
                          : "bg-slate-200/80 text-slate-600"
                      }`}
                    >
                      {statusCounts[tab.id]}
                    </span>
                  </button>
                ))}
              </div>

              {/* Grid / Table Toggle */}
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

        {/* Content: Grid (< lg default) or Table (lg+ default) */}
        <div className="flex-1 overflow-auto">
          {viewMode === "grid" ? (
            loading ? (
              <div className="py-12 text-center text-sm text-slate-400">
                <RefreshCw className="mx-auto mb-2 h-6 w-6 animate-spin text-sky-500" />
                Loading user directory...
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-500">
                No users match the selected filter.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-6 xl:grid-cols-3">
                {filteredUsers.map((u) => {
                  const profile = u.profile || {};
                  const isAllowed = u.isActive !== false;
                  const fullName =
                    `${profile.firstName || ""} ${profile.lastName || ""}`.trim() ||
                    "Student";

                  return (
                    <div
                      key={u.id}
                      className="relative flex flex-col justify-between overflow-hidden rounded-2xl bg-slate-50 p-4 transition-colors"
                    >
                      {/* Card Top: Avatar + Name/Email (left) & Active/Inactive badge (right) */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-400 to-indigo-500 text-sm font-black text-white shadow-xs">
                            {profile.avatar ? (
                              <img
                                src={profile.avatar}
                                alt={fullName}
                                className="h-full w-full rounded-xl object-cover"
                              />
                            ) : (
                              <User className="h-5 w-5" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-slate-900">
                              {fullName}
                            </p>
                            <p className="truncate text-xs text-slate-500">
                              {u.email}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={actionLoadingId === u.id}
                          onClick={() => handleToggleAccess(u.id, !isAllowed)}
                          className={`inline-flex shrink-0 cursor-pointer items-center justify-center rounded-2xl px-3 py-1 text-xs font-semibold transition-colors disabled:opacity-50 ${
                            isAllowed
                              ? "bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/25"
                              : "bg-red-500/15 text-red-700 hover:bg-red-500/25"
                          }`}
                        >
                          {isAllowed ? "Active" : "Inactive"}
                        </button>
                      </div>

                      {/* Card Meta */}
                      <div className="mt-4 grid grid-cols-2 gap-3  py-3 text-xs">
                        <div className="min-w-0">
                          <p className="text-[11px] text-slate-400">
                            Registered On
                          </p>
                          <p className="mt-0.5 truncate font-medium text-slate-700">
                            {u.createdAt
                              ? new Date(u.createdAt).toLocaleDateString()
                              : "Recent"}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] text-slate-400">Phone No</p>
                          <p className="mt-0.5 font-semibold text-slate-700">
                          {profile.phone || "No phone provided"}
                          </p>
                        </div>
                      </div>

                      {/* Card Footer */}
                      <div className="mt-4 flex items-center gap-2 pr-20">
                        

                         <div className="text-right">
                          {/* <p className="text-[11px] text-slate-400 mb-1">
                            Access Status
                          </p> */}
                          <AccessToggle
                            checked={isAllowed}
                            disabled={actionLoadingId === u.id}
                            onToggle={() =>
                              handleToggleAccess(u.id, !isAllowed)
                            }
                            label={`Toggle access for ${fullName}`}
                          />
                        </div>
                      </div>

                      {/* Bottom-right concave curved cutout with spinning badge */}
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
                            navigate(`/admin/user-management/${u.id}`, {
                              state: { student: u },
                            })
                          }
                          title="View user details"
                          aria-label={`View details for ${fullName}`}
                          className="group/badge relative flex h-[58px] w-[58px] shrink-0 cursor-pointer items-center justify-center rounded-full"
                        >
                          <svg
                            viewBox="0 0 100 100"
                            className="h-full w-full animate-[spin_14s_linear_infinite] text-slate-700/70 transition-colors group-hover/badge:text-[#f0440a]"
                            aria-hidden="true"
                          >
                            <defs>
                              <path
                                id={`user-circle-path-${u.id}`}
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
                                href={`#user-circle-path-${u.id}`}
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
                  <th className="py-3.5 px-5">User</th>
                  <th className="py-3.5 px-4">Contact Info</th>
                  <th className="py-3.5 px-4">Registered Date</th>
                  <th className="py-3.5 px-4">Access Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {loading ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-12 text-center text-slate-400"
                    >
                      <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-sky-500" />
                      Loading user directory...
                    </td>
                  </tr>
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-12 text-center text-slate-500"
                    >
                      No users match the selected filter.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => {
                    const profile = u.profile || {};
                    const isAllowed = u.isActive !== false;
                    const fullName =
                      `${profile.firstName || ""} ${profile.lastName || ""}`.trim() ||
                      "Student";

                    return (
                      <tr
                        key={u.id}
                        className="transition-colors hover:bg-slate-50/80"
                      >
                        {/* Image & Name */}
                        <td className="py-4 px-5">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-400 to-indigo-500 text-white font-black text-sm flex items-center justify-center shrink-0 shadow-xs">
                              {profile.avatar ? (
                                <img
                                  src={profile.avatar}
                                  alt={fullName}
                                  className="w-full h-full object-cover rounded-xl"
                                />
                              ) : (
                                <User className="w-5 h-5" />
                              )}
                            </div>
                            <p className="font-semibold text-slate-900">
                              {fullName}
                            </p>
                          </div>
                        </td>

                        {/* Contact */}
                        <td className="py-4 px-4">
                          <p className="font-semibold text-slate-700">
                            {u.email}
                          </p>
                          <p className="text-slate-400 text-[11px]">
                            {profile.phone || "No phone provided"}
                          </p>
                        </td>

                        {/* Registered Date */}
                        <td className="py-4 px-4 text-slate-500">
                          {u.createdAt
                            ? new Date(u.createdAt).toLocaleDateString()
                            : "Recent"}
                        </td>

                        {/* Access Status Toggle */}
                        <td className="py-4 px-4">
                          <AccessToggle
                            checked={isAllowed}
                            disabled={actionLoadingId === u.id}
                            onToggle={() =>
                              handleToggleAccess(u.id, !isAllowed)
                            }
                            label={`Toggle access for ${fullName}`}
                          />
                        </td>

                        {/* Action: Detail Arrow */}
                        <td className="py-4 px-5 text-right">
                          <div className="flex items-center justify-end">
                            <button
                              type="button"
                              onClick={() =>
                                navigate(`/admin/user-management/${u.id}`, {
                                  state: { student: u },
                                })
                              }
                              title="View user details"
                              aria-label={`View details for ${fullName}`}
                              className="inline-flex p-2 cursor-pointer items-center justify-center rounded-2xl transition-colors bg-indigo-50 text-[#f0440a] hover:bg-indigo-100 hover:text-[#f0440a]"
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

export default UserManagementPanel;
