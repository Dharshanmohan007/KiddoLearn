import { useState } from "react";
import PortalLayout from "../common/PortalLayout";
import InstructorSidebar from "./InstructorSidebar";
import InstructorNavbar from "./InstructorNavbar";
import WaitingApprovalModal from "../common/WaitingApprovalModal";
import { useAuth } from "../../context/AuthContext";

export const InstructorLayout = ({
  searchQuery: controlledSearch,
  onSearchChange: controlledOnSearchChange,
  unboxedMain = false,
  children,
}) => {
  const { user } = useAuth();
  const [internalSearch, setInternalSearch] = useState("");
  const isApproved = user?.isApproved === true;
  const [showApprovalModal, setShowApprovalModal] = useState(!isApproved);

  const searchQuery =
    controlledSearch !== undefined ? controlledSearch : internalSearch;
  const handleSearchChange = controlledOnSearchChange || setInternalSearch;

  return (
    <>
      <PortalLayout
        sidebar={<InstructorSidebar />}
        unboxedMain={unboxedMain}
        navbar={
          <InstructorNavbar
            searchQuery={searchQuery}
            onSearchChange={handleSearchChange}
          />
        }
      >
        {children}
      </PortalLayout>

      {!isApproved && (
        <WaitingApprovalModal
          isOpen={showApprovalModal}
          onClose={() => setShowApprovalModal(false)}
        />
      )}
    </>
  );
};

export default InstructorLayout;
