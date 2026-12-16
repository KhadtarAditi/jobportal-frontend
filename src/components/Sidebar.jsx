import {
  Link,
  NavLink,
  useNavigate,
} from "react-router-dom";

import {
  LayoutDashboard,
  UserRound,
  FileText,
  Bookmark,
  BriefcaseBusiness,
  CalendarDays,
  ClipboardList,
  Gift,
  Bell,
  LogOut,
  Building2,
  Users,
  Globe,
} from "lucide-react";

import useAuth from "../hooks/useAuth";

const candidateLinks = [
  ["Dashboard", "/candidate/dashboard", LayoutDashboard],
  ["My Profile", "/candidate/profile", UserRound],
  ["My Resumes", "/candidate/resumes", FileText],
  ["Saved Jobs", "/candidate/saved-jobs", Bookmark],
  ["Applications", "/candidate/applications", BriefcaseBusiness],
  ["Interviews", "/candidate/interviews", CalendarDays],
  ["Assessments", "/candidate/assessments", ClipboardList],
  ["Job Offers", "/candidate/job-offers", Gift],
  ["Notifications", "/candidate/notifications", Bell],
];

const recruiterLinks = [
  ["Dashboard", "/recruiter/dashboard", LayoutDashboard],
  ["My Profile", "/recruiter/profile", UserRound],
  ["Company Profile", "/recruiter/company", Building2],
  ["Manage Jobs", "/recruiter/jobs", BriefcaseBusiness],
  ["Applications", "/recruiter/applications", Users],
  ["Interviews", "/recruiter/interviews", CalendarDays],
  ["Assessments", "/recruiter/assessments", ClipboardList],
  ["Job Offers", "/recruiter/job-offers", Gift],
  ["Notifications", "/recruiter/notifications", Bell],
];

export default function Sidebar({
  onNavigate,
  collapsed = false,
}) {
  const navigate = useNavigate();

  const {
    currentUser,
    isCandidate,
    logout,
  } = useAuth();

  const links = isCandidate
    ? candidateLinks
    : recruiterLinks;

  function handleLogout() {
    logout();
    onNavigate?.();

    navigate("/login", { replace: true });
  }

  return (

    <aside className="w-full min-h-full flex flex-col text-white bg-gradient-to-b from-[#382C3B]/95 to-[#493448]/95 backdrop-blur-2xl">

      {/* LOGO */}

      <Link
        to="/"
        onClick={onNavigate}
        aria-label="JobPortal home"
        className={`flex items-center gap-3 py-7 ${
          collapsed
            ? "justify-center px-2"
            : "px-6"
        }`}
      >

        <div className="shrink-0 bg-[#795478] p-2.5 rounded-xl">
          <BriefcaseBusiness size={23} />
        </div>

        {!collapsed && (

          <span className="font-serif text-2xl whitespace-nowrap">

            Job<span className="text-[#D5B5D8]">Portal.</span>

          </span>

        )}

      </Link>


      {/* USER PROFILE */}

      <div
        className={`mb-6 bg-white/8 border border-white/10 rounded-2xl ${
          collapsed
            ? "mx-2 p-2"
            : "mx-4 p-4"
        }`}
      >

        <div
          className={`flex items-center gap-3 ${
            collapsed ? "justify-center" : ""
          }`}
        >

          <div className="shrink-0 bg-[#795478]/80 p-3 rounded-full">

            <UserRound size={20} />

          </div>

          {!collapsed && (

            <div className="min-w-0">

              <p className="font-semibold truncate">
                {currentUser?.username}
              </p>

              <p className="text-xs text-[#D5B5D8] capitalize">
                {currentUser?.role}
              </p>

            </div>

          )}

        </div>

      </div>


      {/* NAVIGATION */}

      {!collapsed && (

        <p className="px-6 mb-3 text-xs text-[#D5B5D8] tracking-wider font-medium">

          {isCandidate
            ? "CANDIDATE PORTAL"
            : "RECRUITER PORTAL"}

        </p>

      )}

      <nav
        aria-label="Portal navigation"
        className="flex-1 px-3 space-y-1"
      >

        {links.map(([label, path, Icon]) => (

          <NavLink
            key={path}
            to={path}
            onClick={onNavigate}
            title={collapsed ? label : undefined}
            aria-label={label}

            className={({ isActive }) =>
              `group relative flex items-center gap-3 rounded-xl text-sm transition-all duration-300 ${
                collapsed
                  ? "justify-center px-2 py-3"
                  : "px-4 py-3"
              } ${
                isActive
                  ? "bg-[#795478] text-white shadow-lg"
                  : "text-[#E8DFF5] hover:bg-white/10 hover:text-white"
              }`
            }
          >

            {({ isActive }) => (

              <>

                {isActive && (

                  <span className="absolute left-0 top-1/4 h-1/2 w-1 rounded-r-full bg-[#F4DCE5]" />

                )}

                <Icon
                  size={20}
                  className="shrink-0 transition-transform duration-300 motion-safe:group-hover:scale-110"
                />

                {!collapsed && (

                  <span className="whitespace-nowrap">
                    {label}
                  </span>

                )}

              </>

            )}

          </NavLink>

        ))}

      </nav>


      {/* BOTTOM ACTIONS */}

      <div className="p-3 mt-6 border-t border-white/10 space-y-2">

        <Link
          to="/"
          onClick={onNavigate}
          aria-label="Back to website"
          title={collapsed ? "Back to website" : undefined}
          className={`flex items-center gap-3 p-3 text-[#E8DFF5] hover:bg-white/10 rounded-xl text-sm ${
            collapsed ? "justify-center" : ""
          }`}
        >

          <Globe size={20} className="shrink-0" />

          {!collapsed && "Back to Website"}

        </Link>

        <button
          type="button"
          onClick={handleLogout}
          aria-label="Logout"
          title={collapsed ? "Logout" : undefined}
          className={`w-full flex items-center gap-3 p-3 text-red-300 hover:bg-red-500/10 rounded-xl text-sm ${
            collapsed ? "justify-center" : ""
          }`}
        >

          <LogOut size={20} className="shrink-0" />

          {!collapsed && "Logout"}

        </button>

      </div>

    </aside>

  );
}