import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import Breadcrumbs from "../../components/common/Breadcrumbs";
import InstructorDetailsCard from "../../components/Admin/InstructorDetailsCard";

const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:9005/api";

export default function AdminInstructorDetails({ instructorId }) {
  const location = useLocation();
  const [instructor, setInstructor] = useState(
    location.state?.instructor || null
  );
  const [loading, setLoading] = useState(!location.state?.instructor);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (
      location.state?.instructor &&
      String(location.state.instructor.id) === String(instructorId)
    ) {
      setInstructor(location.state.instructor);
      setLoading(false);
      return;
    }

    let active = true;
    const fetchOne = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem("kiddo_key");
        const res = await fetch(`${API_URL}/auth/instructors`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await res.json();
        if (active && res.ok && data.success) {
          const found = (data.instructors || []).find(
            (inst) => String(inst.id) === String(instructorId)
          );
          setInstructor(found || null);
        }
      } catch (err) {
        console.error("Failed to fetch instructor details:", err);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchOne();
    return () => {
      active = false;
    };
  }, [instructorId, location.state]);

  const handleApprovalAction = async (action) => {
    if (!instructor) return;
    setActionLoading(true);
    try {
      const token = localStorage.getItem("kiddo_key");
      const res = await fetch(
        `${API_URL}/auth/instructors/${instructor.id}/approve`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ action }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to update instructor status");
      }

      const nextStatus = action === "approve" ? "approved" : "rejected";
      setInstructor((prev) =>
        prev
          ? {
              ...prev,
              isApproved: action === "approve",
              approvalStatus: nextStatus,
            }
          : prev
      );

      const msg = `Instructor was successfully ${
        action === "approve" ? "Approved" : "Rejected"
      }!`;
      if (action === "approve") toast.success(msg);
      else toast.warn(msg);
    } catch (err) {
      toast.error(err.message || "Failed to update instructor status");
    } finally {
      setActionLoading(false);
    }
  };

  const profile = instructor?.profile || {};
  const fullName =
    `${profile.firstName || ""} ${profile.lastName || ""}`.trim() ||
    instructor?.name ||
    "Instructor Details";

  return (
    <div className="min-w-0 space-y-5 p-3.5 sm:p-6 lg:p-7">
      <Breadcrumbs
        items={[
          { label: "Home", to: "/admin" },
          { label: "Users", to: "/admin/users" },
          { label: fullName },
        ]}
        backTo="/admin/users"
        backLabel="Back to Users"
      />

      <InstructorDetailsCard
        instructor={instructor}
        loading={loading}
        actionLoading={actionLoading}
        onApprove={() => handleApprovalAction("approve")}
        onReject={() => handleApprovalAction("reject")}
      />
    </div>
  );
}
