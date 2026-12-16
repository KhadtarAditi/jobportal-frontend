const BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:8000/api"
).replace(/\/+$/, "");

let accessToken = null;
let refreshToken = null;
let refreshPromise = null;
let sessionVersion = 0;

export function setTokens(tokens) {
  sessionVersion += 1;

  accessToken = tokens.access;
  refreshToken = tokens.refresh;
  refreshPromise = null;
}

export function clearTokens(expired = false) {
  sessionVersion += 1;

  accessToken = null;
  refreshToken = null;
  refreshPromise = null;

  if (expired) {
    window.dispatchEvent(
      new Event("jobportal:session-expired")
    );
  }
}

function getErrorMessage(data, status) {
  if (data?.message) return String(data.message);
  if (data?.detail) return String(data.detail);

  if (data && typeof data === "object") {
    const errors = Object.entries(data);

    if (errors.length > 0) {
      const [field, message] = errors[0];

      return `${field}: ${
        Array.isArray(message)
          ? message.join(" ")
          : JSON.stringify(message)
      }`;
    }
  }

  return `Request failed (${status}).`;
}

async function sendRequest(
  path,
  {
    method = "GET",
    body,
    token,
    signal,
    responseType = "json",
  } = {}
) {
  if (!path.startsWith("/") || path.startsWith("//")) {
    throw new Error("Invalid API path.");
  }

  const isFormData = body instanceof FormData;

  const headers = {
    Accept:
      responseType === "blob"
        ? "application/pdf, application/json"
        : "application/json",
  };

  // Keep normal JSON requests working.
  // Let the browser set multipart headers for uploads.

  if (body !== undefined && !isFormData) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;

  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,

      body:
        body === undefined
          ? undefined
          : isFormData
            ? body
            : JSON.stringify(body),

      signal,
    });

  } catch (error) {
    if (error.name === "AbortError") {
      throw error;
    }

    throw new Error(
      "Cannot connect to the JobPortal backend.",
      { cause: error }
    );
  }

  // Support authenticated file downloads.

  if (response.ok && responseType === "blob") {
    return response.blob();
  }

  const text = await response.text();

  let data = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const error = new Error(
      getErrorMessage(data, response.status)
    );

    error.status = response.status;
    error.data = data;

    throw error;
  }

  return data;
}

async function refreshAccessToken() {
  if (!refreshToken) {
    clearTokens(true);
    throw new Error("Please log in again.");
  }

  if (refreshPromise) {
    return refreshPromise;
  }

  const version = sessionVersion;
  const token = refreshToken;

  const promise = sendRequest("/auth/refresh/", {
    method: "POST",

    body: {
      refresh: token,
    },
  })

    .then((data) => {
      if (version !== sessionVersion) {
        throw new Error("Session has changed.");
      }

      accessToken = data.access;

      return accessToken;
    })

    .catch((error) => {
      if (
        version === sessionVersion &&
        [400, 401, 403].includes(error.status)
      ) {
        clearTokens(true);
      }

      throw error;
    })

    .finally(() => {
      if (refreshPromise === promise) {
        refreshPromise = null;
      }
    });

  refreshPromise = promise;

  return promise;
}

export async function apiRequest(
  path,
  {
    method = "GET",
    body,
    auth = true,
    signal,
    responseType = "json",
  } = {}
) {
  const version = sessionVersion;

  const originalToken = auth
    ? accessToken
    : null;

  if (auth && !originalToken) {
    throw new Error("Please log in first.");
  }

  try {
    return await sendRequest(path, {
      method,
      body,
      token: originalToken,
      signal,
      responseType,
    });

  } catch (error) {
    if (
      !auth ||
      error.status !== 401 ||
      version !== sessionVersion
    ) {
      throw error;
    }

    const newToken =
      accessToken && accessToken !== originalToken
        ? accessToken
        : await refreshAccessToken();

    if (version !== sessionVersion) {
      throw new Error("Session has changed.", {
        cause: error,
      });
    }

    return sendRequest(path, {
      method,
      body,
      token: newToken,
      signal,
      responseType,
    });
  }
}