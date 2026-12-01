import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  Eye,
  GitFork,
  Landmark,
  ShieldCheck,
  User,
  XCircle,
} from "lucide-react";
import Breadcrumbs from "../../components/common/Breadcrumbs";
import { LINKED_ACCOUNTS, SPLIT_TRANSACTIONS } from "./AdminFinance";

export default function AdminFinanceDetails({ transactionId }) {
  const location = useLocation();
  const navigate = useNavigate();

  const account =
    location.state?.account ||
    LINKED_ACCOUNTS.find((a) => String(a.id) === String(transactionId)) ||
    null;

  const transaction =
    location.state?.transaction ||
    SPLIT_TRANSACTIONS.find((t) => String(t.id) === String(transactionId)) ||
    null;

  if (account) {
    const credited = Math.round(account.grossVolume * 0.8);
    const platformFee = account.grossVolume - credited;
    const isActive = account.routeStatus === "active";
    const accountTransactions = SPLIT_TRANSACTIONS.filter(
      (t) => t.instructor.toLowerCase() === account.instructor.toLowerCase()
    );

    return (
      <div className="min-w-0 space-y-5 p-4 sm:p-6 lg:p-7">
        <Breadcrumbs
          items={[
            { label: "Home", to: "/admin" },
            { label: "Finance", to: "/admin/finance" },
            { label: account.instructor },
          ]}
          backTo="/admin/finance"
          backLabel="Back to Finance"
        />

        {/* Top Linked Account Summary */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="headfont text-xl font-bold text-slate-900 sm:text-2xl">
                  {account.instructor}
                </h1>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                    isActive
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {isActive ? (
                    <CheckCircle2 className="h-3 w-3" />
                  ) : (
                    <Clock className="h-3 w-3" />
                  )}
                  {isActive ? "Active Route" : "KYC Pending"}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {account.bankMasked} •{" "}
                <span className="font-semibold text-slate-700">
                  {account.accountId}
                </span>{" "}
                • Last split: {account.lastTransfer}
              </p>
            </div>

            <div className="rounded-2xl bg-[#0a0605] px-5 py-3 text-white sm:text-right">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#ff7650]">
                Auto-Credited (80%)
              </p>
              <p className="headfont text-2xl font-bold">
                ₹{credited.toLocaleString("en-IN")}
              </p>
            </div>
          </div>
        </section>

        {/* Split Breakdown + Route Details */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-8">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:p-6">
              <div className="flex items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#f0440a]/10 text-[#f0440a]">
                  <GitFork className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#f0440a]">
                    / Split Summary /
                  </p>
                  <h2 className="headfont text-base font-bold text-slate-900 sm:text-lg">
                    Route Split Volume ({account.splitRatio})
                  </h2>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <p className="text-[11px] font-medium text-slate-500">
                    Gross Sales Volume
                  </p>
                  <p className="headfont mt-1 text-xl font-bold text-slate-900">
                    ₹{account.grossVolume.toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/50 p-4">
                  <p className="text-[11px] font-semibold text-emerald-800">
                    Instructor Share (80%)
                  </p>
                  <p className="headfont mt-1 text-xl font-bold text-emerald-700">
                    ₹{credited.toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="rounded-xl border border-[#f0440a]/20 bg-[#f0440a]/[0.04] p-4">
                  <p className="text-[11px] font-semibold text-[#f0440a]">
                    Platform Fee (20%)
                  </p>
                  <p className="headfont mt-1 text-xl font-bold text-[#f0440a]">
                    ₹{platformFee.toLocaleString("en-IN")}
                  </p>
                </div>
              </div>
            </section>

            {/* Recent Split Transfers for this Instructor */}
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
              <div className="border-b border-slate-100 p-4 sm:px-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#f0440a]">
                  / Transfer History /
                </p>
                <h2 className="headfont mt-0.5 text-base font-bold text-slate-900">
                  Recent Split Transfers ({accountTransactions.length})
                </h2>
              </div>

              {accountTransactions.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">
                  No recent split transfers recorded in the current filter.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[540px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap">
                        <th className="px-5 py-3">Order / Transfer</th>
                        <th className="px-4 py-3">Student & Item</th>
                        <th className="px-4 py-3">Instructor (80%)</th>
                        <th className="px-4 py-3 text-right">Status</th>
                        <th className="px-5 py-3 text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {accountTransactions.map((tx) => {
                        const share = tx.total - Math.round(tx.total * 0.2);
                        const settled = tx.splitStatus === "settled";
                        const transit = tx.splitStatus === "in_transit";
                        return (
                          <tr key={tx.id} className="hover:bg-slate-50/70">
                            <td className="px-5 py-3">
                              <p className="font-bold text-slate-800">{tx.id}</p>
                              <p className="text-[10px] text-slate-400">
                                {tx.transferId}
                              </p>
                            </td>
                            <td className="px-4 py-3">
                              <p className="font-semibold text-slate-900">
                                {tx.student}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {tx.item}
                              </p>
                            </td>
                            <td className="px-4 py-3 font-bold text-emerald-700">
                              ₹{share}
                            </td>
                            <td className="px-4 py-3 text-right">
                              <span
                                className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                  settled
                                    ? "bg-emerald-100 text-emerald-800"
                                    : transit
                                      ? "bg-amber-100 text-amber-800"
                                      : "bg-red-100 text-red-800"
                                }`}
                              >
                                {settled
                                  ? "Settled"
                                  : transit
                                    ? "In Transit"
                                    : "Reversed"}
                              </span>
                            </td>
                            <td className="px-5 py-3 text-center">
                              <button
                                type="button"
                                onClick={() =>
                                  navigate(`/admin/finance/${tx.id}`, {
                                    state: { transaction: tx },
                                  })
                                }
                                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-indigo-50 text-[#f0440a] hover:bg-indigo-100"
                                title={`View ${tx.id}`}
                              >
                                <Eye className="h-3.5 w-3.5" />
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

          <div className="space-y-5 lg:col-span-4">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
              <div className="flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#f0440a]/10 text-[#f0440a]">
                  <Landmark className="h-4 w-4" />
                </span>
                <h3 className="headfont text-base font-bold text-slate-900">
                  Bank & Route Setup
                </h3>
              </div>
              <dl className="mt-4 space-y-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-slate-500">Account ID</dt>
                  <dd className="font-semibold text-slate-800">
                    {account.accountId}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-slate-500">Settlement Bank</dt>
                  <dd className="font-semibold text-slate-800">
                    {account.bankMasked}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-slate-500">Split Ratio</dt>
                  <dd className="rounded-full bg-[#f0440a]/10 px-2.5 py-0.5 font-bold text-[#f0440a]">
                    {account.splitRatio}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-slate-500">Clearing Cycle</dt>
                  <dd className="font-semibold text-slate-800">
                    T+2 Business Days
                  </dd>
                </div>
              </dl>
            </section>
          </div>
        </div>
      </div>
    );
  }

  if (!transaction) {
    return (
      <div className="min-w-0 space-y-5 p-4 sm:p-6 lg:p-7">
        <Breadcrumbs
          items={[
            { label: "Home", to: "/admin" },
            { label: "Finance", to: "/admin/finance" },
            { label: transactionId || "Split Details" },
          ]}
          backTo="/admin/finance"
          backLabel="Back to Finance"
        />
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">
          Split transaction record not found.
        </div>
      </div>
    );
  }

  const platformShare = Math.round(transaction.total * 0.2);
  const instructorShare = transaction.total - platformShare;
  const isSettled = transaction.splitStatus === "settled";
  const isTransit = transaction.splitStatus === "in_transit";

  return (
    <div className="min-w-0 space-y-5 p-4 sm:p-6 lg:p-7">
      <Breadcrumbs
        items={[
          { label: "Home", to: "/admin" },
          { label: "Finance", to: "/admin/finance" },
          { label: transaction.id },
        ]}
        backTo="/admin/finance"
        backLabel="Back to Finance"
      />

      {/* Top Summary Banner */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="headfont text-xl font-bold text-slate-900 sm:text-2xl">
                {transaction.id}
              </h1>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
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
                ) : (
                  <XCircle className="h-3 w-3" />
                )}
                {isSettled
                  ? "Settled"
                  : isTransit
                    ? "In Transit (T+2 Bank)"
                    : "Reversed"}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Transfer ID:{" "}
              <span className="font-semibold text-slate-700">
                {transaction.transferId}
              </span>{" "}
              • {transaction.date}
            </p>
          </div>

          <div className="rounded-2xl bg-[#0a0605] px-5 py-3 text-white sm:text-right">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#ff7650]">
              Total Captured
            </p>
            <p className="headfont text-2xl font-bold">₹{transaction.total}</p>
          </div>
        </div>
      </section>

      {/* 2-Column Detail Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Split Breakdown & Timeline */}
        <div className="space-y-5 lg:col-span-7">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:p-6">
            <div className="flex items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#f0440a]/10 text-[#f0440a]">
                <GitFork className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#f0440a]">
                  / Gateway Split /
                </p>
                <h2 className="headfont text-base font-bold text-slate-900 sm:text-lg">
                  Automated Split Breakdown (80% / 20%)
                </h2>
              </div>
            </div>

            <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-slate-100">
              <div className="w-4/5 bg-emerald-600" />
              <div className="w-1/5 bg-[#f0440a]" />
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/50 p-4">
                <p className="text-[11px] font-semibold text-emerald-800">
                  Instructor Share (80%)
                </p>
                <p className="headfont mt-1 text-xl font-bold text-emerald-700">
                  ₹{instructorShare}
                </p>
                <p className="mt-1 text-[11px] text-emerald-700/80">
                  Routed to {transaction.instructor}
                </p>
              </div>

              <div className="rounded-xl border border-[#f0440a]/20 bg-[#f0440a]/[0.04] p-4">
                <p className="text-[11px] font-semibold text-[#f0440a]">
                  Learnix Platform Fee (20%)
                </p>
                <p className="headfont mt-1 text-xl font-bold text-[#f0440a]">
                  ₹{platformShare}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  Retained in primary platform ledger
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:p-6">
            <div className="flex items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#f0440a]/10 text-[#f0440a]">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#f0440a]">
                  / Settlement Timeline /
                </p>
                <h2 className="headfont text-base font-bold text-slate-900 sm:text-lg">
                  Split Transfer Lifecycle
                </h2>
              </div>
            </div>

            <ol className="mt-4 space-y-3 text-xs">
              <li className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                <span className="inline-flex items-center gap-2 font-semibold text-slate-800">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  1. Payment captured via {transaction.method}
                </span>
                <span className="text-slate-400">{transaction.date}</span>
              </li>
              <li className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                <span className="inline-flex items-center gap-2 font-semibold text-slate-800">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  2. Split transfer {transaction.transferId} created (80/20)
                </span>
                <span className="text-slate-400">Instant</span>
              </li>
              <li className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                <span className="inline-flex items-center gap-2 font-semibold text-slate-800">
                  {isSettled ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  ) : isTransit ? (
                    <Clock className="h-4 w-4 text-amber-600" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-600" />
                  )}
                  3. Bank route deposit (T+2 clearing)
                </span>
                <span className="font-semibold text-slate-600">
                  {isSettled
                    ? "Credited"
                    : isTransit
                      ? "Clearing (In Transit)"
                      : "Reversed"}
                </span>
              </li>
            </ol>
          </section>
        </div>

        {/* Right: Student, Course & Route Account */}
        <div className="space-y-5 lg:col-span-5">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h3 className="headfont text-base font-bold text-slate-900">
              Purchase Information
            </h3>
            <dl className="mt-4 space-y-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <dt className="inline-flex items-center gap-1.5 text-slate-500">
                  <User className="h-3.5 w-3.5 text-slate-400" />
                  Student
                </dt>
                <dd className="font-semibold text-slate-900">
                  {transaction.student}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="inline-flex items-center gap-1.5 text-slate-500">
                  <BookOpen className="h-3.5 w-3.5 text-slate-400" />
                  Item
                </dt>
                <dd className="text-right font-semibold text-slate-900">
                  {transaction.item}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="inline-flex items-center gap-1.5 text-slate-500">
                  <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                  Purchase Type
                </dt>
                <dd className="rounded-full bg-[#f0440a]/10 px-2.5 py-0.5 font-semibold text-[#f0440a]">
                  {transaction.type}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="inline-flex items-center gap-1.5 text-slate-500">
                  <CreditCard className="h-3.5 w-3.5 text-slate-400" />
                  Method
                </dt>
                <dd className="font-semibold text-slate-800">
                  {transaction.method}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="inline-flex items-center gap-1.5 text-slate-500">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  Date
                </dt>
                <dd className="font-semibold text-slate-800">
                  {transaction.date}
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#f0440a]/10 text-[#f0440a]">
                <Landmark className="h-4 w-4" />
              </span>
              <h3 className="headfont text-base font-bold text-slate-900">
                Linked Route Account
              </h3>
            </div>
            <dl className="mt-4 space-y-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500">Instructor</dt>
                <dd className="font-semibold text-slate-900">
                  {transaction.instructor}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500">Route Account</dt>
                <dd className="font-semibold text-slate-700">
                  acc_RzpRoute_4821
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500">Bank Settlement</dt>
                <dd className="font-semibold text-slate-700">
                  HDFC Bank •••• 4821
                </dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
    </div>
  );
}
