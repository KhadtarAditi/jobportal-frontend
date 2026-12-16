import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Outlet,
  Link,
} from "react-router-dom";

import {
  Menu,
  X,
  UserRound,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import PortalSearch from "../components/PortalSearch";
import NotificationBell from "../components/NotificationBell";

import useAuth from "../hooks/useAuth";


export default function DashboardLayout() {

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const drawerRef = useRef(null);

  const {
    currentUser,
    isCandidate,
  } = useAuth();

  const basePath = isCandidate
    ? "/candidate"
    : "/recruiter";


  useEffect(() => {

    const drawer = drawerRef.current;

    if (!drawer) return;

    if (sidebarOpen && !drawer.open) {
      drawer.showModal();
    }

    if (!sidebarOpen && drawer.open) {
      drawer.close();
    }

  }, [sidebarOpen]);


  useEffect(() => {

    const desktop = window.matchMedia(
      "(min-width: 1024px)"
    );

    function handleResize(event) {
      if (event.matches) {
        setSidebarOpen(false);
      }
    }

    desktop.addEventListener("change", handleResize);

    return () => {
      desktop.removeEventListener("change", handleResize);
    };

  }, []);


  useEffect(() => {

    if (!sidebarOpen) return;

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {

      document.body.style.overflow =
        previousOverflow;

    };

  }, [sidebarOpen]);


  function closeSidebar() {
    setSidebarOpen(false);
  }


  return (

    <div className="min-h-screen bg-transparent flex">

      {/* DESKTOP SIDEBAR */}

      <div
        id="desktop-sidebar"
        className={`hidden lg:block shrink-0 sticky top-0 h-screen overflow-y-auto overflow-x-hidden bg-[#382C3B]/90 backdrop-blur-2xl transition-[width] duration-300 motion-reduce:transition-none ${
          collapsed ? "w-20" : "w-64"
        }`}
      >

        <Sidebar collapsed={collapsed} />

      </div>


      {/* MOBILE SIDEBAR */}

      <dialog
        id="mobile-navigation"
        ref={drawerRef}
        onClose={closeSidebar}
        aria-label="Mobile portal navigation"
        onClick={(event) => {

          const drawer = event.currentTarget;

          if (event.target !== drawer) return;

          const bounds =
            drawer.getBoundingClientRect();

          if (event.clientX > bounds.right) {
            closeSidebar();
          }

        }}
        className="fixed inset-y-0 left-0 right-auto m-0 h-dvh max-h-none w-72 max-w-[88vw] overflow-y-auto bg-[#382C3B] text-white p-0 backdrop:bg-black/40 backdrop:backdrop-blur-sm"
      >

        <div className="relative min-h-full motion-safe:animate-[jp-fade-up_300ms_ease]">

          <button
            type="button"
            aria-label="Close sidebar"
            onClick={closeSidebar}
            className="absolute top-3 right-3 z-10 p-2 rounded-lg text-white hover:bg-white/10"
          >

            <X size={20} />

          </button>

          <Sidebar onNavigate={closeSidebar} />

        </div>

      </dialog>


      {/* DASHBOARD CONTENT */}

      <div className="flex-1 min-w-0">

        <header className="sticky top-0 z-30 bg-[#FFF8FA]/80 backdrop-blur-xl border-b border-[#E8DFF5] px-3 md:px-8 h-20 flex items-center justify-between gap-2">

          {/* LEFT SECTION */}

          <div className="flex items-center gap-2 md:gap-3 min-w-0">

            <button
              type="button"
              aria-label="Open sidebar"
              aria-expanded={sidebarOpen}
              aria-controls="mobile-navigation"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-[#795478] hover:bg-[#E8DFF5] shrink-0"
            >

              <Menu size={24} />

            </button>

            <button
              type="button"
              aria-label={
                collapsed
                  ? "Expand sidebar"
                  : "Collapse sidebar"
              }
              aria-expanded={!collapsed}
              aria-controls="desktop-sidebar"
              title={
                collapsed
                  ? "Expand sidebar"
                  : "Collapse sidebar"
              }
              onClick={() => setCollapsed((value) => !value)}
              className="hidden lg:flex p-2.5 rounded-xl text-[#795478] hover:bg-[#E8DFF5] shrink-0"
            >

              {collapsed
                ? <PanelLeftOpen size={23} />
                : <PanelLeftClose size={23} />}

            </button>

            <div className="min-w-0">

              <h1 className="text-sm sm:text-lg md:text-xl font-semibold text-[#382C3B] truncate">

                {isCandidate
                  ? "Candidate Portal"
                  : "Recruiter Portal"}

              </h1>

              <p className="hidden sm:block text-xs text-[#796A79]">

                JobPortal Management System

              </p>

            </div>

          </div>


          {/* RIGHT SECTION */}

          <div className="flex items-center gap-2 md:gap-4 shrink-0">

            {/* QUICK SEARCH */}

            <PortalSearch />


            {/* NOTIFICATION PREVIEW */}

            <NotificationBell />


            {/* PROFILE */}

            <Link
              to={`${basePath}/profile`}
              aria-label="My profile"
              className="flex items-center gap-3"
            >

              <div className="bg-[#F4DCE5] text-[#795478] rounded-full p-2.5 md:p-3 hover:bg-[#E8DFF5]">

                <UserRound size={20} />

              </div>

              <div className="hidden md:block max-w-32 xl:max-w-48">

                <p className="text-sm font-semibold text-[#382C3B] truncate">

                  {currentUser?.username}

                </p>

                <p className="text-xs text-[#796A79] capitalize">

                  {currentUser?.role}

                </p>

              </div>

            </Link>

          </div>

        </header>


        {/* ALL DASHBOARD PAGES */}

        <main className="p-4 md:p-8">

          <Outlet />

        </main>

      </div>

    </div>

  );

}