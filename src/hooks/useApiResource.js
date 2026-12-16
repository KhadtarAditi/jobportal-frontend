
import {
  useEffect,
  useState,
} from "react";

import { apiRequest } from "../api/client";

// Public demonstration data only
import localJobs from "../data/jobs.json";
import localCompanies from "../data/companies.json";
import localCategories from "../data/categories.json";

// Fallback is restricted to public endpoints
const publicFallbackData = {
  "/jobs/": localJobs,
  "/companies/": localCompanies,
  "/categories/": localCategories,
};

const hasApiBaseUrl = Boolean(
  import.meta.env.VITE_API_BASE_URL?.trim()
);

export function asList(data) {
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.results)) {
    return data.results;
  }

  return [];
}

export default function useApiResource(
  path,
  auth = true,
  scope = ""
) {
  const [revision, setRevision] = useState(0);

  const [state, setState] = useState({
    key: null,
    data: null,
    error: "",
  });

  const key = `${path}:${auth}:${scope}:${revision}`;

  // Never use fallback data for protected endpoints
  const hasFallback =
    !auth &&
    Object.prototype.hasOwnProperty.call(
      publicFallbackData,
      path
    );

  const fallbackData = hasFallback
    ? publicFallbackData[path]
    : null;

  // Production demo mode when no hosted API is configured
  const useDemoData =
    import.meta.env.PROD &&
    !hasApiBaseUrl &&
    hasFallback;

  useEffect(() => {
    if (!path || useDemoData) return;

    const controller = new AbortController();

    apiRequest(path, {
      auth,
      signal: controller.signal,
    })
      .then((data) => {
        if (!controller.signal.aborted) {
          setState({
            key,
            data,
            error: "",
          });
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          const canFallback =
            hasFallback &&
            (
              !error.status ||
              error.status >= 500
            );

          if (canFallback) {
            console.warn(
              `API unavailable for ${path}. Using demo data.`
            );
          }

          setState({
            key,
            data: canFallback
              ? fallbackData
              : null,
            error: canFallback
              ? ""
              : error.message,
          });
        }
      });

    return () => controller.abort();

  }, [
    path,
    auth,
    key,
    useDemoData,
    hasFallback,
    fallbackData,
  ]);

  function refresh() {
    setRevision((previous) => previous + 1);
  }

  return {
    data: useDemoData
      ? fallbackData
      : state.key === key
        ? state.data
        : null,

    error: useDemoData
      ? ""
      : state.key === key
        ? state.error
        : "",

    loading: Boolean(
      path &&
      !useDemoData &&
      state.key !== key
    ),

    refresh,
  };
}
