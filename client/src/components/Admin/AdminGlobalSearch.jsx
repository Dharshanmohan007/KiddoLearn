import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  GraduationCap,
  RefreshCw,
  Search,
  User,
  Users,
  X,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:9005/api";

export default function AdminGlobalSearch() {
  const navigate = useNavigate();
  const containerRef = useRef(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState({
    courses: [],
    instructors: [],
    students: [],
  });

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults({ courses: [], instructors: [], students: [] });
      setLoading(false);
      return undefined;
    }

    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem("kiddo_key");
        const res = await fetch(
          `${API_URL}/admin/search?q=${encodeURIComponent(trimmed)}`,
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );
        const data = await res.json();
        if (active && res.ok && data.success) {
          setResults(
            data.results || { courses: [], instructors: [], students: [] }
          );
        }
      } catch (err) {
        console.error("Admin global search failed:", err);
      } finally {
        if (active) setLoading(false);
      }
    }, 250);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query]);

  const totalResults =
    results.courses.length +
    results.instructors.length +
    results.students.length;

  const handleSelect = (path, state) => {
    setOpen(false);
    setQuery("");
    navigate(path, state ? { state } : undefined);
  };

  return (
    <div ref={containerRef} className="relative hidden sm:block">
      <Search
        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
        aria-hidden="true"
      />
      <input
        type="text"
        value={query}
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        placeholder="Search courses, instructors, students..."
        aria-label="Search courses, instructors, and students"
        className="h-10 w-48 rounded-full border border-slate-200 bg-slate-50 pl-10 pr-8 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#f0440a] focus:bg-white focus:outline-none md:w-72 lg:w-80"
      />
      {query && (
        <button
          type="button"
          onClick={() => {
            setQuery("");
            setResults({ courses: [], instructors: [], students: [] });
          }}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-1 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}

      {open && query.trim() && (
        <div className="absolute right-0 top-full z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl sm:w-96">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-8 text-xs text-slate-400">
              <RefreshCw className="h-4 w-4 animate-spin text-[#f0440a]" />
              Searching...
            </div>
          ) : totalResults === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">
              No matching courses, instructors, or students found.
            </div>
          ) : (
            <div className="max-h-96 divide-y divide-slate-100 overflow-y-auto p-2">
              {/* Courses */}
              {results.courses.length > 0 && (
                <div className="py-1.5">
                  <p className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#f0440a]">
                    Courses ({results.courses.length})
                  </p>
                  {results.courses.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleSelect(`/admin/courses/${c.id}`)}
                      className="flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-slate-50"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        {c.image ? (
                          <img
                            src={c.image}
                            alt={c.title}
                            className="h-8 w-10 shrink-0 rounded-lg object-cover"
                          />
                        ) : (
                          <span className="grid h-8 w-10 shrink-0 place-items-center rounded-lg bg-[#f0440a]/10 text-[#f0440a]">
                            <BookOpen className="h-4 w-4" />
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-slate-900">
                            {c.title}
                          </p>
                          <p className="truncate text-[11px] text-slate-400">
                            {c.subtitle}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold capitalize text-slate-600">
                        {c.status}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {/* Instructors */}
              {results.instructors.length > 0 && (
                <div className="py-1.5">
                  <p className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#f0440a]">
                    Instructors ({results.instructors.length})
                  </p>
                  {results.instructors.map((inst) => (
                    <button
                      key={inst.id}
                      type="button"
                      onClick={() =>
                        handleSelect(`/admin/users/${inst.id}`, {
                          instructor: inst.raw,
                        })
                      }
                      className="flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-slate-50"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        {inst.avatar ? (
                          <img
                            src={inst.avatar}
                            alt={inst.name}
                            className="h-8 w-8 shrink-0 rounded-full object-cover"
                          />
                        ) : (
                          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#f0440a]/10 text-[#f0440a]">
                            <GraduationCap className="h-4 w-4" />
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-slate-900">
                            {inst.name}
                          </p>
                          <p className="truncate text-[11px] text-slate-400">
                            {inst.subtitle}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold capitalize text-slate-600">
                        {inst.status}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {/* Students */}
              {results.students.length > 0 && (
                <div className="py-1.5">
                  <p className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#f0440a]">
                    Students ({results.students.length})
                  </p>
                  {results.students.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() =>
                        handleSelect(`/admin/user-management/${st.id}`, {
                          student: st.raw,
                        })
                      }
                      className="flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-slate-50"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        {st.avatar ? (
                          <img
                            src={st.avatar}
                            alt={st.name}
                            className="h-8 w-8 shrink-0 rounded-full object-cover"
                          />
                        ) : (
                          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-600">
                            <Users className="h-4 w-4" />
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-slate-900">
                            {st.name}
                          </p>
                          <p className="truncate text-[11px] text-slate-400">
                            {st.subtitle}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${
                          st.status === "active"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {st.status}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
