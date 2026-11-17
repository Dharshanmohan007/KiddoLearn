import React, { useState } from "react";
import InstructorNavbar from "../../components/Instructor/InstructorNavbar";
import WaitingApprovalModal from "../../components/common/WaitingApprovalModal";
import { useAuth } from "../../context/AuthContext";

export const InstructorDashboard = () => {
  const { user } = useAuth();
  const profile = user?.profile || {};

  const isApproved = user?.isApproved === true;
  // If not approved, modal stays open blocking actions
  const [showApprovalModal, setShowApprovalModal] = useState(!isApproved);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col relative">
      <InstructorNavbar />

      {/* Waiting For Admin Approval Popup / Modal */}
      {!isApproved && (
        <WaitingApprovalModal
          isOpen={showApprovalModal}
          onClose={() => setShowApprovalModal(false)}
        />
      )}

    </div>
  );
};

export default InstructorDashboard;
