import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Search,
  X,
  LayoutDashboard,
  UserRound,
  FileText,
  Bookmark,
  BriefcaseBusiness,
  CalendarDays,
  ClipboardList,
  Gift,
  Bell,
  Building2,
  Users,
  ArrowUpRight,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";


const candidatePages = [
  ["Dashboard", "/candidate/dashboard", LayoutDashboard],
  ["My Profile", "/candidate/profile", UserRound],
  ["My Resumes", "/candidate/resumes", FileText],
  ["Saved Jobs", "/candidate/saved-jobs", Bookmark],
  ["Applications", "/candidate/applications", BriefcaseBusiness],
  ["Interviews", "/candidate/interviews", CalendarDays],
  ["Assessments", "/candidate/assessments", ClipboardList],
  ["Job Offers", "/candidate/job-offers", Gift],
  ["Notifications", "/candidate/notifications", Bell],
  ["Explore Jobs", "/jobs", Search],
];

const recruiterPages = [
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


export default function PortalSearch() {

  const navigate = useNavigate();

  const { isCandidate } = useAuth();

  const dialogRef = useRef(null);
  const inputRef = useRef(null);

  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  const pages = isCandidate
    ? candidatePages
    : recruiterPages;

  const filtered = pages.filter(([label]) =>
    label.toLowerCase().includes(
      query.trim().toLowerCase()
    )
  );


  // OPEN SEARCH

  const openSearch = useCallback(() => {

    const dialog = dialogRef.current;

    if (!dialog || dialog.open) return;

    setQuery("");

    dialog.showModal();

    setOpen(true);

    inputRef.current?.focus();

  }, []);


  // KEYBOARD SHORTCUT

  useEffect(() => {

    function handleKeyDown(event) {

      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k"
      ) {

        event.preventDefault();

        openSearch();

      }

    }

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {

      document.removeEventListener(
        "keydown",
        handleKeyDown
      );

    };

  }, [openSearch]);


  function closeSearch() {

    dialogRef.current?.close();

    setOpen(false);

  }


  function goToPage(path) {

    closeSearch();

    navigate(path);

  }


  return (

    <>

      {/* SEARCH BUTTON */}

      <button
        type="button"
        onClick={openSearch}
        aria-label="Quick search"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-xl border border-[#E8DFF5] bg-white/60 hover:bg-[#E8DFF5]/60 px-3 py-2.5 text-[#795478] transition"
      >

        <Search size={19} />

        <span className="hidden lg:inline text-sm">
          Quick search
        </span>

        <kbd className="hidden xl:inline text-xs bg-[#F4DCE5] rounded-md px-2 py-1">

          Ctrl K

        </kbd>

      </button>


      {/* SEARCH DIALOG */}

      <dialog
        ref={dialogRef}
        onClose={() => setOpen(false)}
        aria-label="Quick portal search"
        className="fixed inset-0 m-auto w-[92%] max-w-xl max-h-[85vh] rounded-3xl border border-[#E8DFF5] bg-white/95 backdrop-blur-2xl p-0 shadow-2xl backdrop:bg-[#382C3B]/35 backdrop:backdrop-blur-md overflow-hidden"
      >

        <div className="p-5 border-b border-[#E8DFF5] flex items-center justify-between">

          <h2 className="font-serif text-2xl text-[#382C3B]">

            Quick search

          </h2>

          <button
            type="button"
            onClick={closeSearch}
            aria-label="Close search"
            className="p-2 rounded-xl text-[#795478] hover:bg-[#E8DFF5]"
          >

            <X size={21} />

          </button>

        </div>


        {/* SEARCH INPUT */}

        <form
          onSubmit={(event) => {

            event.preventDefault();

            if (filtered.length > 0) {
              goToPage(filtered[0][1]);
            }

          }}
          className="p-4"
        >

          <div className="flex items-center gap-3 bg-[#FFF8FA] border border-[#E8DFF5] rounded-xl px-4 py-3">

            <Search
              size={20}
              className="text-[#795478] shrink-0"
            />

            <input
              ref={inputRef}
              value={query}
              onChange={(event) =>
                setQuery(event.target.value)
              }
              aria-label="Search portal pages"
              placeholder="Search portal pages..."
              className="w-full bg-transparent outline-none text-[#382C3B]"
            />

          </div>

        </form>


        {/* SEARCH RESULTS */}

        <div className="px-4 pb-4 max-h-[45vh] overflow-y-auto space-y-1">

          {filtered.length === 0 ? (

            <p className="p-6 text-center text-[#796A79]">

              No matching pages.

            </p>

          ) : (

            filtered.map(([label, path, Icon]) => (

              <button
                key={path}
                type="button"
                onClick={() => goToPage(path)}
                className="group w-full flex items-center gap-3 p-3 rounded-xl hover:bg-[#E8DFF5] text-left transition"
              >

                <div className="p-2.5 bg-[#F4DCE5] rounded-lg text-[#795478]">

                  <Icon size={19} />

                </div>

                <span className="flex-1 font-medium text-[#382C3B]">

                  {label}

                </span>

                <ArrowUpRight
                  size={17}
                  className="text-[#795478] opacity-60 group-hover:opacity-100"
                />

              </button>

            ))

          )}

        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-xs text-[#796A79] border-t border-[#E8DFF5]">

          <span>Enter · Open first result</span>

          <span>Esc · Close search</span>

        </div>

      </dialog>

    </>

  );

}