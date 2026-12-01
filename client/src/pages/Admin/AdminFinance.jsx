import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  GitFork,
  IndianRupee,
  Landmark,
  Layers,
  Search,
  TrendingUp,
} from "lucide-react";

const MONTHLY_SPLIT = [
  { month: "Jan", fullCourse: 98, chapter: 44 },
  { month: "Feb", fullCourse: 118, chapter: 50 },
  { month: "Mar", fullCourse: 105, chapter: 49 },
  { month: "Apr", fullCourse: 148, chapter: 64 },
  { month: "May", fullCourse: 136, chapter: 60 },
  { month: "Jun", fullCourse: 179, chapter: 70 },
];

export const SPLIT_TRANSACTIONS = [
  {
    id: "ORD-8924",
    transferId: "trf_91A8K2",
    student: "Aarav Sharma",
    instructor: "Priya Nair",
    item: "Foundational Maths & Mental Arithmetic",
    type: "Full Course",
    method: "UPI",
    total: 499,
    splitStatus: "settled",
    date: "Today, 11:20 AM",
    createdAt: "2026-12-01",
  },
  {
    id: "ORD-8923",
    transferId: "trf_91A8J7",
    student: "Diya Patel",
    instructor: "Arjun Mehta",
    item: "Science Explorers • Chapter 02",
    type: "Single Chapter",
    method: "Card",
    total: 249,
    splitStatus: "in_transit",
    date: "Today, 10:05 AM",
    createdAt: "2026-12-01",
  },
  {
    id: "ORD-8922",
    transferId: "trf_91A7P4",
    student: "Rohan Verma",
    instructor: "Surya Chandran",
    item: "Creative Coding with Scratch",
    type: "Full Course",
    method: "UPI",
    total: 699,
    splitStatus: "settled",
    date: "Yesterday, 6:40 PM",
    createdAt: "2026-11-30",
  },
  {
    id: "ORD-8921",
    transferId: "trf_91A6M1",
    student: "Ananya Iyer",
    instructor: "Priya Nair",
    item: "Foundational Maths • Chapter 01",
    type: "Single Chapter",
    method: "NetBanking",
    total: 199,
    splitStatus: "reversed",
    date: "18 Nov 2026, 3:12 PM",
    createdAt: "2026-11-18",
  },
];

export const LINKED_ACCOUNTS = [
  {
    id: "acc_101",
    instructor: "Priya Nair",
    accountId: "acc_RzpRoute_4821",
    bankMasked: "HDFC Bank •••• 4821",
    splitRatio: "80% / 20%",
    grossVolume: 68400,
    routeStatus: "active",
    lastTransfer: "Today, 11:20 AM",
  },
  {
    id: "acc_102",
    instructor: "Surya Chandran",
    accountId: "acc_RzpRoute_9104",
    bankMasked: "ICICI Bank •••• 9104",
    splitRatio: "80% / 20%",
    grossVolume: 54200,
    routeStatus: "active",
    lastTransfer: "Yesterday, 6:40 PM",
  },
  {
    id: "acc_103",
    instructor: "Arjun Mehta",
    accountId: "acc_RzpRoute_3319",
    bankMasked: "SBI •••• 3319",
    splitRatio: "80% / 20%",
    grossVolume: 48600,
    routeStatus: "active",
    lastTransfer: "Today, 10:05 AM",
  },
  {
    id: "acc_104",
    instructor: "Meera Krishnan",
    accountId: "acc_RzpRoute_7752",
    bankMasked: "Axis Bank •••• 7752",
    splitRatio: "80% / 20%",
    grossVolume: 36800,
    routeStatus: "kyc_pending",
    lastTransfer: "On Hold (KYC)",
  },
];

const TOP_COURSES = [
  {
    title: "Foundational Maths & Mental Arithmetic",
    revenue: "₹84,200",
    share: 82,
    mix: "68% Full • 32% Chapters",
  },
  {
    title: "Science Explorers: Physics & Living World",
    revenue: "₹66,400",
    share: 64,
    mix: "58% Full • 42% Chapters",
  },
  {
    title: "Creative Coding & Logic Puzzles",
    revenue: "₹49,800",
    share: 48,
    mix: "74% Full • 26% Chapters",
  },
];

export const AdminFinance = () => {
  const navigate = useNavigate();
  const [fromDate, setFromDate] = useState("2026-11-01");
  const [toDate, setToDate] = useState("2026-12-01");
  const [ledgerTab, setLedgerTab] = useState("splits");
  const [searchQuery, setSearchQuery] = useState("");
  const [txFilter, setTxFilter] = useState("all");
  const [accountFilter, setAccountFilter] = useState("all");

  const dateAndSearchTx = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SPLIT_TRANSACTIONS.filter((t) => {
      if (fromDate && t.createdAt && t.createdAt < fromDate) return false;
      if (toDate && t.createdAt && t.createdAt > toDate) return false;
      if (!q) return true;
      return (
        t.id.toLowerCase().includes(q) ||
        t.transferId.toLowerCase().includes(q) ||
        t.student.toLowerCase().includes(q) ||
        t.instructor.toLowerCase().includes(q) ||
        t.item.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, fromDate, toDate]);

  const txCounts = useMemo(
    () => ({
      all: dateAndSearchTx.length,
      full: dateAndSearchTx.filter((t) => t.type === "Full Course").length,
      chapter: dateAndSearchTx.filter((t) => t.type === "Single Chapter").length,
    }),
    [dateAndSearchTx]
  );

  const filteredTransactions = useMemo(() => {
    if (txFilter === "all") return dateAndSearchTx;
    return dateAndSearchTx.filter((t) =>
      txFilter === "full"
        ? t.type === "Full Course"
        : t.type === "Single Chapter"
    );
  }, [dateAndSearchTx, txFilter]);

  const searchAccounts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return LINKED_ACCOUNTS;
    return LINKED_ACCOUNTS.filter(
      (a) =>
        a.instructor.toLowerCase().includes(q) ||
        a.bankMasked.toLowerCase().includes(q) ||
        a.accountId.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const accountCounts = useMemo(
    () => ({
      all: searchAccounts.length,
      active: searchAccounts.filter((a) => a.routeStatus === "active").length,
      kyc_pending: searchAccounts.filter((a) => a.routeStatus === "kyc_pending")
        .length,
    }),
    [searchAccounts]
  );

  const filteredAccounts = useMemo(() => {
    if (accountFilter === "all") return searchAccounts;
    return searchAccounts.filter((a) => a.routeStatus === accountFilter);
  }, [searchAccounts, accountFilter]);

  return (
    <div className="flex min-w-0 flex-col space-y-4 p-4 sm:p-5 lg:h-full lg:p-6">
      {/* Header Row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#f0440a]">
            / Split Payment Ledger /
          </p>
          <h1 className="headfont mt-1 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Finance & Split Settlements
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs shadow-2xs">
            <Calendar className="h-3.5 w-3.5 text-[#f0440a]" />
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              aria-label="From date"
              className="cursor-pointer text-xs font-medium text-slate-700 focus:outline-none"
            />
            <span className="text-slate-400">to</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              aria-label="To date"
              className="cursor-pointer text-xs font-medium text-slate-700 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => toast.info("Split settlement report exported!")}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-[#f0440a]/40 hover:text-[#f0440a]"
          >
            <Download className="h-3.5 w-3.5" />
            Export Report
          </button>
        </div>
      </div>

      {/* 4 Compact KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {/* Dark Featured Card */}
        <div className="relative overflow-hidden rounded-2xl bg-[#0a0605] p-3.5 text-white shadow-sm sm:p-4">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[#ff5a2a]/25 blur-2xl"
          />
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-white/70">
              Gross Payment Volume
            </span>
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-white/10 text-[#ff5a2a]">
              <IndianRupee className="h-3.5 w-3.5" />
            </span>
          </div>
          <p className="headfont mt-1.5 text-xl font-bold tracking-tight">
            ₹2,48,500
          </p>
          <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#ff7650]">
            <TrendingUp className="h-3 w-3" />
            +26.8% vs last month
          </p>
        </div>

        {/* Platform Split (20%) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs sm:p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-slate-500">
              Platform Split (20%)
            </span>
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#f0440a]/10 text-[#f0440a]">
              <Layers className="h-3.5 w-3.5" />
            </span>
          </div>
          <p className="headfont mt-1.5 text-xl font-bold text-slate-900">
            ₹49,700
          </p>
          <p className="mt-1 text-[11px] font-medium text-emerald-600">
            Auto-routed at checkout
          </p>
        </div>

        {/* Instructor Split Share (80%) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs sm:p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-slate-500">
              Instructor Split (80%)
            </span>
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-emerald-50 text-emerald-600">
              <GitFork className="h-3.5 w-3.5" />
            </span>
          </div>
          <p className="headfont mt-1.5 text-xl font-bold text-slate-900">
            ₹1,98,800
          </p>
          <p className="mt-1 text-[11px] font-medium text-slate-500">
            Auto-split to 18 linked accounts
          </p>
        </div>

        {/* In-Transit T+2 Settlement */}
        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs sm:p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-slate-500">
              In-Transit (T+2 Bank)
            </span>
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-amber-50 text-amber-600">
              <Clock className="h-3.5 w-3.5" />
            </span>
          </div>
          <p className="headfont mt-1.5 text-xl font-bold text-slate-900">
            ₹12,400
          </p>
          <p className="mt-1 text-[11px] font-semibold text-amber-700">
            99.4% auto-split success rate
          </p>
        </div>
      </div>

      {/* Bottom Interactive Ledger (Scrollable Table) */}
      <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
        <div className="flex flex-col gap-2.5 border-b border-slate-100 p-3.5 xl:flex-row xl:items-center xl:justify-between">
          {/* Left: Ledger Tabs */}
          <div className="inline-flex w-fit max-w-full overflow-x-auto rounded-xl bg-slate-100 p-1 text-xs">
            <button
              type="button"
              onClick={() => setLedgerTab("splits")}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition ${
                ledgerTab === "splits"
                  ? "bg-[#f0440a] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <GitFork className="h-3.5 w-3.5" />
              Split Transactions
            </button>
            <button
              type="button"
              onClick={() => setLedgerTab("accounts")}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition ${
                ledgerTab === "accounts"
                  ? "bg-[#f0440a] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Landmark className="h-3.5 w-3.5" />
              Linked Instructor Accounts
            </button>
          </div>

          {/* Right: Search + Segmented Status/Type Filter Tabs */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between xl:justify-end">
            <div className="relative min-w-0 sm:w-56 lg:w-64">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder={
                  ledgerTab === "splits"
                    ? "Search order, student, course..."
                    : "Search instructor, bank, ID..."
                }
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder-slate-400 outline-none transition focus:border-[#f0440a] focus:bg-white"
              />
            </div>

            {ledgerTab === "splits" ? (
              <div className="flex max-w-full items-center overflow-x-auto rounded-lg bg-slate-100 p-1">
                {[
                  { id: "all", label: "All" },
                  { id: "full", label: "Full Course" },
                  { id: "chapter", label: "Single Chapter" },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setTxFilter(f.id)}
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                      txFilter === f.id
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    <span>{f.label}</span>
                    <span
                      className={`inline-flex h-4 min-w-4 items-center justify-center rounded px-1 text-[10px] font-bold ${
                        txFilter === f.id
                          ? "bg-indigo-50 text-[#f0440a]"
                          : "bg-slate-200/80 text-slate-600"
                      }`}
                    >
                      {txCounts[f.id]}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex max-w-full items-center overflow-x-auto rounded-lg bg-slate-100 p-1">
                {[
                  { id: "all", label: "All" },
                  { id: "active", label: "Active" },
                  { id: "kyc_pending", label: "KYC Pending" },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setAccountFilter(f.id)}
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                      accountFilter === f.id
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    <span>{f.label}</span>
                    <span
                      className={`inline-flex h-4 min-w-4 items-center justify-center rounded px-1 text-[10px] font-bold ${
                        accountFilter === f.id
                          ? "bg-indigo-50 text-[#f0440a]"
                          : "bg-slate-200/80 text-slate-600"
                      }`}
                    >
                      {accountCounts[f.id]}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {ledgerTab === "splits" ? (
          <div className="min-h-0 flex-1 overflow-auto">
            <table className="w-full min-w-[740px] border-collapse text-left text-xs">
              <thead className="sticky top-0 z-10">
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap">
                  <th className="px-5 py-3.5">Order ID</th>
                  <th className="px-4 py-3.5">Student & Item</th>
                  <th className="px-4 py-3.5">Instructor</th>
                  <th className="px-4 py-3.5">Total Paid</th>
                  <th className="px-4 py-3.5">Instructor (80%)</th>
                  <th className="px-4 py-3.5">Platform (20%)</th>
                  <th className="px-4 py-3.5 text-right">Split Status</th>
                  <th className="px-5 py-3.5 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredTransactions.map((tx) => {
                  const platformShare = Math.round(tx.total * 0.2);
                  const instructorShare = tx.total - platformShare;
                  const isSettled = tx.splitStatus === "settled";
                  const isTransit = tx.splitStatus === "in_transit";
                  return (
                    <tr key={tx.id} className="transition-colors hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <p className="font-bold text-slate-800">{tx.id}</p>
                        <p className="text-[10px] font-medium text-slate-400">
                          {tx.transferId}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-slate-900">{tx.student}</p>
                        <p className="mt-0.5 inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                          <BookOpen className="h-3 w-3 text-[#f0440a]" />
                          {tx.item}
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-semibold text-slate-600">
                            {tx.type}
                          </span>
                        </p>
                      </td>
                      <td className="px-4 py-3.5 font-medium text-slate-700">
                        {tx.instructor}
                      </td>
                      <td className="px-4 py-3.5 font-bold text-slate-900">
                        ₹{tx.total}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-emerald-700">
                        ₹{instructorShare}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-[#f0440a]">
                        ₹{platformShare}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                            isSettled
                              ? "bg-emerald-100 text-emerald-800"
                              : isTransit
                                ? "bg-amber-100 text-amber-800"
                                : "bg-red-100 text-red-800"
                          }`}
                        >
                          {isSettled ? (
                            <CheckCircle2 className="h-3 w-3" />
                          ) : isTransit ? (
                            <Clock className="h-3 w-3" />
                          ) : null}
                          {isSettled
                            ? "Settled"
                            : isTransit
                              ? "In Transit"
                              : "Reversed"}
                        </span>
                        <p className="mt-0.5 text-[10px] text-slate-400">
                          {tx.date}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/admin/finance/${tx.id}`, {
                              state: { transaction: tx },
                            })
                          }
                          title={`View ${tx.id} split details`}
                          aria-label={`View ${tx.id} split details`}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl bg-indigo-50 text-[#f0440a] transition-colors hover:bg-indigo-100"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="min-h-0 flex-1 overflow-auto">
            <table className="w-full min-w-[700px] border-collapse text-left text-xs">
              <thead className="sticky top-0 z-10">
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap">
                  <th className="px-5 py-3.5">Instructor</th>
                  <th className="px-4 py-3.5">Linked Route Account</th>
                  <th className="px-4 py-3.5">Split Rule</th>
                  <th className="px-4 py-3.5">Gross Volume</th>
                  <th className="px-4 py-3.5">Auto-Credited (80%)</th>
                  <th className="px-4 py-3.5">Last Split</th>
                  <th className="px-4 py-3.5 text-right">Route Status</th>
                  <th className="px-5 py-3.5 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredAccounts.map((acc) => {
                  const credited = Math.round(acc.grossVolume * 0.8);
                  const isActive = acc.routeStatus === "active";
                  return (
                    <tr key={acc.id} className="transition-colors hover:bg-slate-50/70">
                      <td className="px-5 py-3.5 font-bold text-slate-900">
                        {acc.instructor}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-slate-700">
                          {acc.bankMasked}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {acc.accountId}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="rounded-full bg-[#f0440a]/10 px-2.5 py-0.5 text-[10px] font-bold text-[#f0440a]">
                          {acc.splitRatio}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-medium text-slate-700">
                        ₹{acc.grossVolume.toLocaleString("en-IN")}
                      </td>
                      <td className="px-4 py-3.5 font-bold text-emerald-700">
                        ₹{credited.toLocaleString("en-IN")}
                      </td>
                      <td className="px-4 py-3.5 text-slate-500">
                        {acc.lastTransfer}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                            isActive
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {isActive ? "Active" : "KYC Pending"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/admin/finance/${acc.id}`, {
                              state: { account: acc },
                            })
                          }
                          title={`View ${acc.instructor} route account details`}
                          aria-label={`View ${acc.instructor} route account details`}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl bg-indigo-50 text-[#f0440a] transition-colors hover:bg-indigo-100"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default AdminFinance;
