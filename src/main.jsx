import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "./index.css";

import App from "./App.jsx";

import AuthProvider from "./context/AuthContext.jsx";

import JobProvider from "./context/JobContext.jsx";

import SavedJobsProvider from "./context/SavedJobsProvider.jsx";


createRoot(
  document.getElementById("root")
).render(

  <StrictMode>

    <AuthProvider>

      <JobProvider>

        <SavedJobsProvider>

          <App />

        </SavedJobsProvider>

      </JobProvider>

    </AuthProvider>

  </StrictMode>

);