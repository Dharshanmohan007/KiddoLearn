import React from "react";
import UserInstructorAreaGraph from "../Admin/UserInstructorAreaGraph.jsx";
import WelcomeCard from "../../components/Admin/WelcomeCard.jsx";
import FinanceGraph from "../../components/Admin/FinanceGraph.jsx";
import CourseStatus from "../../components/Admin/CourseStatus.jsx";
import AdminStatCard from "../../components/Admin/AdminStatCard.jsx";

export const AdminDashboardHome = () => {
  return (
    <div className="grid w-full grid-cols-1 gap-3 lg:h-full lg:grid-cols-12 lg:grid-rows-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      {/* Top-left WelcomeCard */}
      <section className="min-h-[200px] overflow-hidden rounded-2xl border border-slate-200/80 shadow-sm transition-colors lg:col-span-3 lg:min-h-0">
        <WelcomeCard />
      </section>
      <section className="min-h-[200px] lg:col-span-5 lg:min-h-0">
        <AdminStatCard />
      </section>
      <section className="min-h-[200px] overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-colors sm:p-5 lg:col-span-4 lg:min-h-0">
        <CourseStatus />
      </section>

      {/* Bottom-left FinanceGraph */}
      <section className="min-h-[260px] overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-colors sm:p-5 lg:col-span-6 lg:min-h-0">
        <FinanceGraph />
      </section>

      {/* Bottom-right container */}
      <section className="min-h-[260px] overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-colors sm:p-5 lg:col-span-6 lg:min-h-0">
        <UserInstructorAreaGraph />
      </section>
    </div>
  );
};

export default AdminDashboardHome;
