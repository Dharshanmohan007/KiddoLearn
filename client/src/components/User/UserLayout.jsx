import { useState } from "react";
import PortalLayout from "../common/PortalLayout";
import UserSidebar from "./UserSidebar";
import UserNavbar from "./UserNavbar";

export const UserLayout = ({
  searchQuery: controlledSearch,
  onSearchChange: controlledOnSearchChange,
  unboxedMain = false,
  children,
}) => {
  const [internalSearch, setInternalSearch] = useState("");
  const searchQuery =
    controlledSearch !== undefined ? controlledSearch : internalSearch;
  const handleSearchChange = controlledOnSearchChange || setInternalSearch;

  return (
    <PortalLayout
      sidebar={<UserSidebar />}
      unboxedMain={unboxedMain}
      navbar={
        <UserNavbar
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
        />
      }
    >
      {children}
    </PortalLayout>
  );
};

export default UserLayout;
