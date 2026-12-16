import {
  useRef,
  useState,
} from "react";

import { SavedJobsContext } from "./savedJobsContext";

import useAuth from "../hooks/useAuth";

import useApiResource, {
  asList,
} from "../hooks/useApiResource";

import { apiRequest } from "../api/client";

export default function SavedJobsProvider({
  children,
}) {
  const {
    currentUser,
    isCandidate,
  } = useAuth();

  const resource = useApiResource(
    isCandidate
      ? "/candidate/saved-jobs/"
      : null,
    true,
    currentUser?.user_id
  );

  const savedJobs = isCandidate
    ? asList(resource.data)
    : [];

  const [busy, setBusy] = useState(false);

  const operationLock = useRef(false);

  function isSaved(jobId) {
    return savedJobs.some(
      (item) =>
        Number(item.job_id) === Number(jobId)
    );
  }

  async function runOperation(
    operation,
    message
  ) {
    if (!isCandidate) {
      return {
        success: false,
        message: "Please sign in as a candidate.",
      };
    }

    if (
      operationLock.current ||
      resource.loading
    ) {
      return {
        success: false,
        message: "Please wait.",
      };
    }

    operationLock.current = true;

    setBusy(true);

    try {
      await operation();

      resource.refresh();

      return {
        success: true,
        message,
      };

    } catch (error) {
      return {
        success: false,
        message: error.message,
      };

    } finally {
      operationLock.current = false;
      setBusy(false);
    }
  }

  async function toggleSavedJob(jobId) {
    if (resource.error) {
      return {
        success: false,
        message: resource.error,
      };
    }

    const existing = savedJobs.find(
      (item) =>
        Number(item.job_id) === Number(jobId)
    );

    if (existing) {
      return removeSavedJob(
        existing.saved_job_id
      );
    }

    return runOperation(
      () =>
        apiRequest("/candidate/saved-jobs/", {
          method: "POST",

          body: {
            job_id: Number(jobId),
            notes: "",
          },
        }),
      "Job saved successfully."
    );
  }

  async function removeSavedJob(savedJobId) {
    return runOperation(
      () =>
        apiRequest(
          `/candidate/saved-jobs/${savedJobId}/`,
          {
            method: "DELETE",
          }
        ),
      "Job removed from saved jobs."
    );
  }

  async function updateSavedJob(
    savedJobId,
    updates
  ) {
    return runOperation(
      () =>
        apiRequest(
          `/candidate/saved-jobs/${savedJobId}/`,
          {
            method: "PATCH",

            body: {
              notes: updates.notes || "",

              reminder_date:
                updates.reminder_date || null,
            },
          }
        ),
      "Saved job updated successfully."
    );
  }

  const value = {
    savedJobs,
    isSaved,
    toggleSavedJob,
    updateSavedJob,
    removeSavedJob,

    loading: resource.loading,

    error: resource.error,

    busy,

    refresh: resource.refresh,
  };

  return (
    <SavedJobsContext.Provider value={value}>
      {children}
    </SavedJobsContext.Provider>
  );
}