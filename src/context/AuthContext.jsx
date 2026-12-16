import { useEffect, useState } from "react";

import { AuthContext } from "./authContext";

import {
  apiRequest,
  setTokens,
  clearTokens,
} from "../api/client";

export default function AuthProvider({ children }) {
  const [session, setSession] = useState(null);

  useEffect(() => {
    function handleExpiry() {
      setSession(null);
    }

    window.addEventListener(
      "jobportal:session-expired",
      handleExpiry
    );

    return () => {
      window.removeEventListener(
        "jobportal:session-expired",
        handleExpiry
      );
    };
  }, []);

  async function login(email, password) {
    try {
      const data = await apiRequest("/auth/login/", {
        method: "POST",
        auth: false,
        body: {
          email,
          password,
        },
      });

      setTokens(data);

      setSession({
        user: data.user,
        candidate: data.candidate,
        recruiter: data.recruiter,
      });

      return {
        success: true,
        user: data.user,
        message: data.message,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
      };
    }
  }

  async function register(formData) {
    try {
      const data = await apiRequest("/auth/register/", {
        method: "POST",
        auth: false,
        body: formData,
      });

      setTokens(data);

      setSession({
        user: data.user,
        candidate: data.candidate,
        recruiter: data.recruiter,
      });

      return {
        success: true,
        user: data.user,
        message: data.message,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
      };
    }
  }

  async function refreshProfile() {
    const data = await apiRequest("/auth/me/");

    setSession({
      user: data.user,
      candidate: data.candidate,
      recruiter: data.recruiter,
    });

    return data;
  }

  function logout() {
    clearTokens();
    setSession(null);
  }

  const currentUser = session?.user || null;

  const value = {
    currentUser,

    candidate: session?.candidate || null,

    recruiter: session?.recruiter || null,

    isAuthenticated: Boolean(currentUser),

    isCandidate: currentUser?.role === "candidate",

    isRecruiter: currentUser?.role === "recruiter",

    login,
    register,
    refreshProfile,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}