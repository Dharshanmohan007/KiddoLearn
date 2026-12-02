import React, { useEffect, useState } from "react";
import UserInstructorAreaGraph from "../Admin/UserInstructorAreaGraph.jsx";
import WelcomeCard from "../../components/Admin/WelcomeCard.jsx";
import FinanceGraph from "../../components/Admin/FinanceGraph.jsx";
import CourseStatus from "../../components/Admin/CourseStatus.jsx";
import AdminStatCard from "../../components/Admin/AdminStatCard.jsx";

const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:9005/api";

export const AdminDashboardHome = () => {
  const [overview, setOverview] = useState(null);

  useEffect(() => {
    let active = true;
    const fetchOverview = async () => {
      try {
        const token = localStorage.getItem("kiddo_key");
        const res = await fetch(`${API_URL}/admin/overview`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await res.json();
        if (active && res.ok && data.success && data.data) {
          setOverview(data.data);
        }
      } catch (err) {
        console.error("Failed to fetch admin overview:", err);
      }
    };
    fetchOverview();
    return () => {
      active = false;
    };
  }, []);

  const statCardProps = overview
    ? {
        totalEnrolled: overview.studentsEnrolled ?? 0,
        publishedCount: overview.publishedCourses ?? 0,
        avgRating: overview.avgRating ?? 0,
        totalVideos: overview.uploadedVideos ?? 0,
      }
    : undefined;

  const publishedCourseStubs = overview
    ? Array.from({ length: overview.publishedCourses ?? 0 }, (_, idx) => ({
        id: `pub-${idx}`,
      }))
    : undefined;

  return (
    <div className="grid w-full grid-cols-1 gap-3 lg:h-full lg:grid-cols-12 lg:grid-rows-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      {/* Top-left WelcomeCard */}
      <section className="min-h-[200px] overflow-hidden rounded-2xl border border-slate-200/80 shadow-sm transition-colors lg:col-span-3 lg:min-h-0">
        <WelcomeCard />
      </section>
      <section className="min-h-[200px] lg:col-span-5 lg:min-h-0">
        <AdminStatCard stats={statCardProps} courses={publishedCourseStubs} />
      </section>
      <section className="min-h-[200px] overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-colors sm:p-5 lg:col-span-4 lg:min-h-0">
        <CourseStatus counts={overview?.courseStatus} />
      </section>

      {/* Bottom-left FinanceGraph */}
      <section className="min-h-[260px] overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-colors sm:p-5 lg:col-span-6 lg:min-h-0">
        <FinanceGraph data={overview?.monthlyRevenue} />
      </section>

      {/* Bottom-right container */}
      <section className="min-h-[260px] overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-colors sm:p-5 lg:col-span-6 lg:min-h-0">
        <UserInstructorAreaGraph data={overview?.monthlySignups} />
      </section>
    </div>
  );
};

export default AdminDashboardHome;
