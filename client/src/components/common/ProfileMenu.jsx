import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronDown, KeyRound, LogOut, UserRound } from "lucide-react";

export default function ProfileMenu({
  profile = {},
  role,
  profileTo,
  onProfileClick,
  onLogout,
  compact = false,
}) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const name =
    `${profile.firstName || ""} ${profile.lastName || ""}`.trim() || role;

  const handleProfileClick = () => {
    setOpen(false);
    if (onProfileClick) {
      onProfileClick();
      return;
    }
    if (profileTo) {
      navigate(profileTo);
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`${name} account menu`}
        className={`flex cursor-pointer items-center text-left transition focus:outline-none ${
          compact ? "rounded-full p-0" : "gap-2 rounded-xl p-1.5"
        }`}
      >
        {profile.avatar ? (
          <img
            src={profile.avatar}
            alt=""
            referrerPolicy="no-referrer"
            className={`${
              compact ? "h-10 w-10" : "h-9 w-9"
            } rounded-full border border-slate-200 object-cover`}
          />
        ) : (
          <span
            className={`flex ${
              compact ? "h-10 w-10" : "h-9 w-9"
            } items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700`}
          >
            {(profile.firstName?.[0] || role?.[0] || "U").toUpperCase()}
          </span>
        )}
        {!compact && (
          <>
            <span className="hidden min-w-0 sm:flex sm:flex-col">
              <span className="max-w-36 truncate text-xs font-bold text-slate-800">
                {name}
              </span>
              <span className="text-[11px] text-slate-500">{role}</span>
            </span>
            <ChevronDown
              className={`hidden h-4 w-4 text-slate-500 transition-transform duration-200 sm:block ${
                open ? "rotate-180" : "rotate-0"
              }`}
            />
          </>
        )}
      </button>

      {open && (
        <>
          <button
            className="fixed inset-0 z-40 cursor-default"
            aria-label="Close profile menu"
            onClick={() => setOpen(false)}
          />
          <div
            role="menu"
            className="absolute right-0 z-50 mt-2 w-52 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-xl"
          >
            <button
              role="menuitem"
              onClick={handleProfileClick}
              className="cursor-pointer flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-slate-700 hover:bg-slate-50"
            >
              <UserRound className="h-4 w-4" /> Profile
            </button>
            <button
              role="menuitem"
              onClick={() => setOpen(false)}
              className="cursor-pointer flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-slate-700 hover:bg-slate-50"
            >
              <KeyRound className="h-4 w-4" /> Change Password
            </button>
            <button
              role="menuitem"
              onClick={onLogout}
              className="cursor-pointer flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-indigo-600 "
            >
              <LogOut className="h-4 w-4" /> Log out
            </button>
          </div>
        </>
      )}
    </div>
  );
}
