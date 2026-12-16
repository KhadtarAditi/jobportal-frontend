import { useState } from "react";

import {
  Link,
  NavLink,
  useNavigate,
} from "react-router-dom";

import {
  BriefcaseBusiness,
  ArrowUpRight,
  Menu,
  X,
  UserRound,
  LogOut,
  LayoutDashboard,
} from "lucide-react";

import useAuth from "../hooks/useAuth";

const navLinks = [
  { label: "Home", path: "/" },
  { label: "Find jobs", path: "/jobs" },
  { label: "Companies", path: "/companies" },
  { label: "Categories", path: "/categories" },
  { label: "About", path: "/about" },
  { label: "Contact", path: "/contact" },
];

const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-full bg-[#795478] px-5 py-3 text-sm font-semibold text-white hover:bg-[#654365] transition";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const navigate = useNavigate();

  const {
    currentUser,
    isAuthenticated,
    isCandidate,
    logout,
  } = useAuth();

  const dashboardPath = isCandidate
    ? "/candidate/dashboard"
    : "/recruiter/dashboard";

  function closeMenu() {
    setMenuOpen(false);
  }

  function handleLogout() {
    logout();
    closeMenu();

    navigate("/login", {
      replace: true,
    });
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[#EADCE8] bg-[#FFF8FA]/95 backdrop-blur-md">

      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">

        <div className="flex items-center justify-between gap-5 min-h-[76px]">

          {/* BRAND */}

          <Link
            to="/"
            onClick={closeMenu}
            className="flex items-center gap-3 shrink-0"
          >

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#795478] text-white">

              <BriefcaseBusiness size={22} />

            </div>

            <span className="editorial-heading text-2xl text-[#382C3B]">

              Job<span className="text-[#795478]">Portal.</span>

            </span>

          </Link>

          {/* DESKTOP NAVIGATION */}

          <nav
            aria-label="Main navigation"
            className="hidden xl:flex items-center gap-1"
          >

            {navLinks.map(({ label, path }) => (

              <NavLink
                key={path}
                to={path}
                end={path === "/"}
                className={({ isActive }) =>
                  `rounded-full px-3.5 py-2.5 text-sm whitespace-nowrap font-medium transition ${
                    isActive
                      ? "bg-[#E8DFF5] text-[#795478]"
                      : "text-[#59485F] hover:bg-[#F4DCE5]"
                  }`
                }
              >

                {label}

              </NavLink>

            ))}

          </nav>

          {/* DESKTOP ACCOUNT ACTIONS */}

          <div className="hidden xl:flex items-center gap-3">

            {isAuthenticated ? (

              <>

                <Link
                  to={dashboardPath}
                  className={primaryButton}
                >

                  <LayoutDashboard size={17} />

                  Dashboard

                </Link>

                <Link
                  to={
                    isCandidate
                      ? "/candidate/profile"
                      : "/recruiter/profile"
                  }
                  aria-label="My profile"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F4DCE5] text-[#795478]"
                >

                  <UserRound size={20} />

                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Sign out"
                  title="Sign out"
                  className="rounded-full p-2.5 text-[#795478] hover:bg-[#F4DCE5]"
                >

                  <LogOut size={20} />

                </button>

              </>

            ) : (

              <>

                <Link
                  to="/login"
                  className="text-sm font-semibold text-[#59485F] whitespace-nowrap px-3 py-2"
                >

                  Sign in

                </Link>

                <Link
                  to="/register"
                  className={primaryButton}
                >

                  Get started

                  <ArrowUpRight size={17} />

                </Link>

              </>

            )}

          </div>

          {/* MOBILE MENU */}

          <button
            type="button"
            aria-label={
              menuOpen ? "Close menu" : "Open menu"
            }
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() =>
              setMenuOpen((previous) => !previous)
            }
            className="xl:hidden rounded-xl bg-[#F4DCE5] p-2.5 text-[#795478]"
          >

            {menuOpen ? (
              <X size={24} />
            ) : (
              <Menu size={24} />
            )}

          </button>

        </div>

      </div>

      {/* MOBILE NAVIGATION */}

      {menuOpen && (

        <div
          id="mobile-navigation"
          className="xl:hidden border-t border-[#EADCE8] bg-[#FFF8FA] max-h-[80vh] overflow-y-auto"
        >

          <nav
            aria-label="Mobile navigation"
            className="px-5 py-4 space-y-1"
          >

            {navLinks.map(({ label, path }) => (

              <NavLink
                key={path}
                to={path}
                end={path === "/"}
                onClick={closeMenu}
                className={({ isActive }) =>
                  `block rounded-xl px-4 py-3 text-sm font-medium transition ${
                    isActive
                      ? "bg-[#E8DFF5] text-[#795478]"
                      : "text-[#59485F] hover:bg-[#F4DCE5]"
                  }`
                }
              >

                {label}

              </NavLink>

            ))}

          </nav>

          <div className="border-t border-[#EADCE8] p-5 space-y-3">

            {isAuthenticated ? (

              <>

                <Link
                  to={
                    isCandidate
                      ? "/candidate/profile"
                      : "/recruiter/profile"
                  }
                  onClick={closeMenu}
                  className="flex items-center gap-3 rounded-2xl bg-white border border-[#EADCE8] p-4"
                >

                  <div className="rounded-full bg-[#F4DCE5] p-3 text-[#795478]">

                    <UserRound size={22} />

                  </div>

                  <div className="min-w-0">

                    <p className="font-semibold text-sm truncate">

                      {currentUser?.username}

                    </p>

                    <p className="text-xs text-[#795478] capitalize">

                      {currentUser?.role}

                    </p>

                  </div>

                </Link>

                <Link
                  to={dashboardPath}
                  onClick={closeMenu}
                  className={`${primaryButton} w-full`}
                >

                  <LayoutDashboard size={18} />

                  My dashboard

                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-[#D5B5D8] py-3 text-sm font-medium text-[#795478]"
                >

                  <LogOut size={18} />

                  Sign out

                </button>

              </>

            ) : (

              <>

                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="block rounded-full border border-[#D5B5D8] py-3 text-center text-sm font-semibold text-[#795478]"
                >

                  Sign in

                </Link>

                <Link
                  to="/register"
                  onClick={closeMenu}
                  className={`${primaryButton} w-full`}
                >

                  Create account

                  <ArrowUpRight size={18} />

                </Link>

              </>

            )}

          </div>

        </div>

      )}

    </header>
  );
}