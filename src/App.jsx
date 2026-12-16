import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// GLOBAL ANIMATIONS

import BackgroundSparkles from "./components/BackgroundSparkles";
import SiteEffects from "./components/SiteEffects";

// LAYOUTS

import MainLayout from "./layouts/MainLayout";
import DashboardLayout from "./layouts/DashboardLayout";

// PROTECTED ROUTE

import ProtectedRoute from "./components/ProtectedRoute";

// PUBLIC PAGES

import Home from "./pages/Home";
import About from "./pages/About";
import Jobs from "./pages/Jobs";
import JobDetails from "./pages/JobDetails";
import Companies from "./pages/Companies";
import CompanyDetails from "./pages/CompanyDetails";
import Categories from "./pages/Categories";
import Contact from "./pages/Contact";
import FAQ from "./pages/FAQ";
import NotFound from "./pages/NotFound";
import Login from "./pages/Login";
import Register from "./pages/Register";

// DASHBOARD PAGES

import CandidateDashboard from "./pages/CandidateDashboard";
import RecruiterDashboard from "./pages/RecruiterDashboard";
import Profile from "./pages/Profile";
import Resumes from "./pages/Resumes";
import SavedJobs from "./pages/SavedJobs";
import Applications from "./pages/Applications";

// PORTAL MODULES

import {
  ManageJobsPage,
  InterviewsPage,
  AssessmentsPage,
  JobOffersPage,
  NotificationsPage,
  CompanyProfilePage,
} from "./pages/PortalModules";

export default function App() {
  return (
    <BrowserRouter>

      {/* GLOBAL SPARKLE ANIMATION */}

      <BackgroundSparkles />

      {/* GLOBAL HOVER ANIMATIONS */}

      <SiteEffects />

      <Routes>

        {/* PUBLIC WEBSITE */}

        <Route element={<MainLayout />}>

          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="jobs" element={<Jobs />} />
          <Route path="jobs/:id" element={<JobDetails />} />
          <Route path="companies" element={<Companies />} />
          <Route path="companies/:id" element={<CompanyDetails />} />
          <Route path="categories" element={<Categories />} />
          <Route path="contact" element={<Contact />} />
          <Route path="faq" element={<FAQ />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />

        </Route>

        {/* CANDIDATE PORTAL */}

        <Route element={<ProtectedRoute role="candidate" />}>

          <Route
            path="candidate"
            element={<DashboardLayout />}
          >

            <Route
              index
              element={<Navigate to="dashboard" replace />}
            />

            <Route
              path="dashboard"
              element={<CandidateDashboard />}
            />

            <Route
              path="profile"
              element={<Profile />}
            />

            <Route
              path="resumes"
              element={<Resumes />}
            />

            <Route
              path="saved-jobs"
              element={<SavedJobs />}
            />

            <Route
              path="applications"
              element={<Applications />}
            />

            <Route
              path="interviews"
              element={<InterviewsPage />}
            />

            <Route
              path="assessments"
              element={<AssessmentsPage />}
            />

            <Route
              path="job-offers"
              element={<JobOffersPage />}
            />

            <Route
              path="notifications"
              element={<NotificationsPage />}
            />

          </Route>

        </Route>

        {/* RECRUITER PORTAL */}

        <Route element={<ProtectedRoute role="recruiter" />}>

          <Route
            path="recruiter"
            element={<DashboardLayout />}
          >

            <Route
              index
              element={<Navigate to="dashboard" replace />}
            />

            <Route
              path="dashboard"
              element={<RecruiterDashboard />}
            />

            <Route
              path="profile"
              element={<Profile />}
            />

            <Route
              path="company"
              element={<CompanyProfilePage />}
            />

            <Route
              path="jobs"
              element={<ManageJobsPage />}
            />

            <Route
              path="applications"
              element={<Applications />}
            />

            <Route
              path="interviews"
              element={<InterviewsPage />}
            />

            <Route
              path="assessments"
              element={<AssessmentsPage />}
            />

            <Route
              path="job-offers"
              element={<JobOffersPage />}
            />

            <Route
              path="notifications"
              element={<NotificationsPage />}
            />

          </Route>

        </Route>

        {/* PAGE NOT FOUND */}

        <Route element={<MainLayout />}>

          <Route path="*" element={<NotFound />} />

        </Route>

      </Routes>

    </BrowserRouter>
  );
}