import {
  useEffect,
  useState,
} from "react";

import { apiRequest } from "../api/client";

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

  useEffect(() => {
    if (!path) return;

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
          setState({
            key,
            data: null,
            error: error.message,
          });
        }
      });

    return () => controller.abort();

  }, [path, auth, key]);

  function refresh() {
    setRevision((previous) => previous + 1);
  }

  return {
    data: state.key === key ? state.data : null,

    error: state.key === key ? state.error : "",

    loading: Boolean(path && state.key !== key),

    refresh,
  };
}