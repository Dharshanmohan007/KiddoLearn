import { useState } from "react";
import UserSidebar from "./UserSidebar";
import UserNavbar from "./UserNavbar";

export const UserLayout = ({
  searchQuery: controlledSearch,
  onSearchChange: controlledOnSearchChange,
  children,
}) => {
  const [internalSearch, setInternalSearch] = useState("");
  const searchQuery =
    controlledSearch !== undefined ? controlledSearch : internalSearch;
  const handleSearchChange = controlledOnSearchChange || setInternalSearch;

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#F5F6F8] p-3 pb-24 sm:p-5 sm:pb-24 md:pb-5">
      <div className="mx-auto flex min-h-[calc(100vh-2.5rem)] max-w-[1440px] gap-4 sm:gap-6">
        {/* Left Vertical Pill Sidebar */}
        <UserSidebar />

        {/* Right Column: Top Navbar + Page Content */}
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <UserNavbar
            searchQuery={searchQuery}
            onSearchChange={handleSearchChange}
          />
          <main className="flex-1 min-w-0">{children}</main>
        </div>
      </div>
    </div>
  );
};

export default UserLayout;
