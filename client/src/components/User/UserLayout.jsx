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
    <div className="min-h-screen bg-slate-50 p-3 pb-24 transition-colors sm:p-4 md:pb-4 lg:p-5">
      <div className="mx-auto flex w-full max-w-[1600px] items-start gap-3 sm:gap-4 lg:gap-3">
        {/* Left floating icon-only pill sidebar */}
        <UserSidebar />

        {/* Right main column: floating navbar + scrollable workspace */}
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <UserNavbar
            searchQuery={searchQuery}
            onSearchChange={handleSearchChange}
          />
          <main className="h-[calc(100vh-160px)] w-full overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-sm transition-colors lg:h-[calc(100vh-120px)]">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
};

export default UserLayout;
