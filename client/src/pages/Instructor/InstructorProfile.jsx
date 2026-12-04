import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import InstructorLayout from "../../components/Instructor/InstructorLayout";
import Breadcrumbs from "../../components/common/Breadcrumbs";
import InstructorDetailsCard from "../../components/Admin/InstructorDetailsCard";
import { useAuth } from "../../context/AuthContext";
import { fetchMyInstructorCourses } from "../../services/instructorApiService";
import { getApprovalStatus } from "../../services/instructorCourseService";

/**
 * Logged-in Instructor's Profile page reusing the shared InstructorDetailsCard
 * layout to display profile metadata, published/pending courses, feedback, and activity.
 */
export default function InstructorProfile() {
  const navigate = useNavigate();
  const { user, loading, refreshUser } = useAuth();
  const [rawCourses, setRawCourses] = useState([]);

  useEffect(() => {
    refreshUser?.({ silent: true });
    fetchMyInstructorCourses(user)
      .then(setRawCourses)
      .catch(() => setRawCourses([]));
  }, [refreshUser, user]);

  const instructorRecord = useMemo(() => {
    if (!user) return null;
    const profile = user.profile || {};
    const qualification =
      profile.qualification ||
      profile.qualifications ||
      user.qualification ||
      "";
    const experience =
      profile.experience ||
      (profile.experienceYears !== undefined &&
      profile.experienceYears !== null &&
      profile.experienceYears !== ""
        ? `${profile.experienceYears}+ years experience`
        : "");
    const approvalStatus =
      user.approvalStatus || (user.isApproved ? "approved" : "pending");

    return {
      ...user,
      approvalStatus,
      qualification: qualification || undefined,
      profile: {
        ...profile,
        qualification: qualification || undefined,
        experience: experience || undefined,
      },
    };
  }, [user]);

  const instructorCourses = useMemo(() => {
    const profile = user?.profile || {};
    const fullName =
      `${profile.firstName || ""} ${profile.lastName || ""}`.trim() ||
      user?.name ||
      "Instructor";

    return rawCourses.map((course) => ({
      ...course,
      grade: course.grade || course.eduLevel || course.gradeLabel || "All Levels",
      eduCategory: course.eduCategory || course.category || "Curriculum",
      enrollments: course.enrollments ?? course.enrolledCount ?? 0,
      reviews: course.reviews ?? course.reviewCount ?? "0",
      price: course.price || (course.fee ? `₹${course.fee}` : "Chapter-wise"),
      status: getApprovalStatus(course),
      instructor:
        typeof course.instructor === "string"
          ? course.instructor
          : course.instructor?.name || fullName,
    }));
  }, [rawCourses, user]);

  return (
    <InstructorLayout>
      <div className="min-w-0 space-y-5 p-3.5 sm:p-6 lg:p-7">
        <Breadcrumbs
          items={[
            { label: "Home", to: "/instructor" },
            { label: "Profile" },
          ]}
          backTo="/instructor"
          backLabel="Back to Dashboard"
        />

        <InstructorDetailsCard
          instructor={instructorRecord}
          loading={loading && !user}
          fallbackBackTo="/instructor"
          fallbackBackLabel="Back to Dashboard"
          courses={instructorCourses}
          onOpenCourse={(course) =>
            navigate(`/instructor/courses/${course.id}`, { state: { course } })
          }
        />
      </div>
    </InstructorLayout>
  );
}
