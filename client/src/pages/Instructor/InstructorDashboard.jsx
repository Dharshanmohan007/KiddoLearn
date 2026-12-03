import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import InstructorLayout from "../../components/Instructor/InstructorLayout";
import WelcomeCard from "../../components/Admin/WelcomeCard";
import CourseStatus from "../../components/Admin/CourseStatus";
import FinanceGraph from "../../components/Admin/FinanceGraph";
import CourseEnrollmentGraph from "../../components/Instructor/CourseEnrollmentGraph";
import StackCards from "../../components/common/StackCards";
import { useAuth } from "../../context/AuthContext";
import { fetchMyInstructorCourses } from "../../services/instructorApiService";
import {
  getApprovalStatus,
  getInstructorCourseLessons,
  isCourseApproved,
} from "../../services/instructorCourseService";

export const InstructorDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    let active = true;
    fetchMyInstructorCourses(user)
      .then((list) => {
        if (active) setCourses(list);
      })
      .catch(() => {
        if (active) setCourses([]);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const stats = useMemo(() => {
    const approved = courses.filter((c) => isCourseApproved(c));
    const pendingCount = courses.filter((c) => {
      const status = getApprovalStatus(c);
      return status === "pending" || status === "draft";
    }).length;
    const rejectedCount = courses.filter(
      (c) => getApprovalStatus(c) === "rejected"
    ).length;
    const totalVideos = courses.reduce(
      (sum, c) => sum + getInstructorCourseLessons(c).length,
      0
    );
    const totalEnrolled = courses.reduce(
      (sum, c) => sum + (Number(c.enrolledCount) || 0),
      0
    );
    const avgRating =
      courses.length > 0
        ? (
            courses.reduce((sum, c) => sum + (Number(c.rating) || 0), 0) /
            courses.length
          ).toFixed(1)
        : "0.0";

    return {
      approvedCount: approved.length,
      pendingCount,
      rejectedCount,
      totalVideos,
      totalEnrolled,
      avgRating,
    };
  }, [courses]);

  const monthlyRevenueData = useMemo(() => {
    const baseRevenue = courses.reduce(
      (sum, c) =>
        sum +
        (Number(c.fee) || 0) * Math.round((Number(c.enrolledCount) || 0) * 0.04),
      0
    );
    const multipliers = [0.62, 0.74, 0.68, 0.91, 0.85, 1.0];
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];

    return months.map((month, idx) => {
      const revenue =
        baseRevenue > 0
          ? Math.round((baseRevenue * multipliers[idx]) / 100) * 100
          : 0;
      const inLakhs = (revenue / 100000).toFixed(2);
      return {
        month,
        revenue,
        label: `₹${inLakhs}L`,
        enrollments: Math.round(stats.totalEnrolled * 0.025 * multipliers[idx]),
      };
    });
  }, [courses, stats.totalEnrolled]);

  return (
    <InstructorLayout
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      unboxedMain
    >
      <div className="grid w-full grid-cols-1 gap-3 lg:h-full lg:grid-cols-12 lg:grid-rows-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        {/* Row 1, Card 1: Reused Admin WelcomeCard */}
        <section className="min-h-[200px] overflow-hidden rounded-2xl border border-slate-200/80 shadow-sm transition-colors lg:col-span-3 lg:min-h-0">
          <WelcomeCard fallbackName="Educator" />
        </section>

        {/* Row 1, Card 2 (Center): 2x2 Interlocking Stack Cards */}
        <section className="h-full min-h-[200px] lg:col-span-5 lg:min-h-0">
          <StackCards
            onTotalProfitClick={() => navigate("/instructor/finance")}
            onConversionRateClick={() => navigate("/instructor/courses")}
          />
        </section>

        {/* Row 1, Card 3: Reused Admin CourseStatus */}
        <section className="min-h-[200px] overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-colors sm:p-5 lg:col-span-4 lg:min-h-0">
          <CourseStatus
            counts={{
              approved: stats.approvedCount,
              pending: stats.pendingCount,
              rejected: stats.rejectedCount,
            }}
            viewAllTo="/instructor/courses"
            labels={{
              approved: "Approved",
              pending: "Pending",
              rejected: "Rejected",
            }}
          />
        </section>

        {/* Row 2, Card 1: Monthly Students Enrolled per Course Pill Graph */}
        <section className="min-h-[260px] overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-colors sm:p-5 lg:col-span-6 lg:min-h-0">
          <CourseEnrollmentGraph courses={courses} />
        </section>

        {/* Row 2, Card 2: Reused Admin FinanceGraph */}
        <section className="min-h-[260px] overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-colors sm:p-5 lg:col-span-6 lg:min-h-0">
          <FinanceGraph data={monthlyRevenueData} />
        </section>
      </div>
    </InstructorLayout>
  );
};

export default InstructorDashboard;
