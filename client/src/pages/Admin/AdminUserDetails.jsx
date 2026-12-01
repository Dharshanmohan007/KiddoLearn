import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import Breadcrumbs from "../../components/common/Breadcrumbs";
import UserDetailsCard from "../../components/Admin/UserDetailsCard";

const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:9005/api";

export default function AdminUserDetails({ userId }) {
  const location = useLocation();
  const [student, setStudent] = useState(location.state?.student || null);
  const [loading, setLoading] = useState(!location.state?.student);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (
      location.state?.student &&
      String(location.state.student.id) === String(userId)
    ) {
      setStudent(location.state.student);
      setLoading(false);
      return;
    }

    let active = true;
    const fetchOne = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem("kiddo_key");
        const res = await fetch(`${API_URL}/auth/users`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await res.json();
        if (active && res.ok && data.success) {
          const found = (data.users || []).find(
            (u) => String(u.id) === String(userId)
          );
          setStudent(found || null);
        }
      } catch (err) {
        console.error("Failed to fetch user details:", err);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchOne();
    return () => {
      active = false;
    };
  }, [userId, location.state]);

  const handleToggleAccess = async (nextActive) => {
    if (!student) return;
    setActionLoading(true);
    try {
      const token = localStorage.getItem("kiddo_key");
      const res = await fetch(`${API_URL}/auth/users/${student.id}/access`, {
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

      setStudent((prev) =>
        prev ? { ...prev, isActive: nextActive } : prev
      );

      if (nextActive) toast.success("User access allowed!");
      else toast.warn("User access removed!");
    } catch (err) {
      toast.error(err.message || "Failed to update user access");
    } finally {
      setActionLoading(false);
    }
  };

  const profile = student?.profile || {};
  const fullName =
    `${profile.firstName || ""} ${profile.lastName || ""}`.trim() ||
    student?.name ||
    "User Details";

  return (
    <div className="min-w-0 space-y-5 p-3.5 sm:p-6 lg:p-7">
      <Breadcrumbs
        items={[
          { label: "Home", to: "/admin" },
          { label: "User Management", to: "/admin/user-management" },
          { label: fullName },
        ]}
        backTo="/admin/user-management"
        backLabel="Back to Users"
      />

      <UserDetailsCard
        student={student}
        loading={loading}
        actionLoading={actionLoading}
        onToggleAccess={handleToggleAccess}
      />
    </div>
  );
}
