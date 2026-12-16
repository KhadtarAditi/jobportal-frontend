import { useState } from "react";

import { useNavigate } from "react-router-dom";

import { Bookmark } from "lucide-react";

import useAuth from "../hooks/useAuth";
import useSavedJobs from "../hooks/useSavedJobs";

export default function SaveJobButton({
  jobId,
  job,
  compact = false,
  iconOnly = false,
  className = "",
}) {
  const navigate = useNavigate();

  const {
    isAuthenticated,
    isCandidate,
  } = useAuth();

  const {
    isSaved,
    toggleSavedJob,
    loading,
    busy,
  } = useSavedJobs();

  const [message, setMessage] = useState("");

  const [error, setError] = useState("");

  const id = jobId ?? job?.job_id;

  const saved = isSaved(id);

  async function handleClick(event) {
    event.preventDefault();
    event.stopPropagation();

    setMessage("");
    setError("");

    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    if (!isCandidate) {
      setError(
        "Only candidates can save jobs."
      );

      return;
    }

    const result = await toggleSavedJob(id);

    if (result.success) {
      setMessage(result.message);
    } else {
      setError(result.message);
    }
  }

  if (isAuthenticated && !isCandidate) {
    return null;
  }

  return (
    <div className="inline-flex flex-col gap-1">

      <button
        type="button"
        title={saved ? "Remove saved job" : "Save job"}
        aria-label={
          saved ? "Remove saved job" : "Save job"
        }
        aria-pressed={saved}
        disabled={busy || loading || !id}
        onClick={handleClick}
        className={`
          inline-flex items-center justify-center
          gap-2 rounded-xl border px-4 py-2.5
          font-medium transition disabled:opacity-50
          ${
            saved
              ? "bg-[#F4DCE5] border-[#D5B5D8] text-[#795478]"
              : "bg-white border-[#E8DFF5] text-[#795478] hover:bg-[#FFF8FA]"
          }
          ${className}
        `}
      >

        <Bookmark
          size={19}
          fill={saved ? "currentColor" : "none"}
        />

        {!compact && !iconOnly && (
          <span>
            {loading
              ? "Loading..."
              : saved
                ? "Saved"
                : "Save job"}
          </span>
        )}

      </button>

      {message && (
        <span
          role="status"
          className="text-xs text-green-700"
        >
          {message}
        </span>
      )}

      {error && (
        <span
          role="alert"
          className="text-xs text-red-600"
        >
          {error}
        </span>
      )}

    </div>
  );
}