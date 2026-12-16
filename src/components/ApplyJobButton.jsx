import { useState } from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  CheckCircle2,
  Send,
  X,
} from "lucide-react";

import useAuth from "../hooks/useAuth";
import useApplications from "../hooks/useApplications";


export default function ApplyJobButton({
  jobId,
  job,
  className = "",
}) {
  const navigate = useNavigate();

  const {
    isAuthenticated,
    isCandidate,
  } = useAuth();

  const {
    myResumes,
    hasApplied,
    applyForJob,
    loading,
    error: resourceError,
  } = useApplications();

  const id = jobId ?? job?.job_id;

  const [open, setOpen] = useState(false);

  const [resumeId, setResumeId] = useState("");

  const [coverLetter, setCoverLetter] =
    useState("");

  const [busy, setBusy] = useState(false);

  const [message, setMessage] = useState("");

  const [error, setError] = useState("");

  const applied = hasApplied(id);

  const defaultResume =
    myResumes.find(
      (item) => Boolean(item.is_default)
    ) || myResumes[0];

  const selectedResume =
    resumeId ||
    defaultResume?.resume_id ||
    "";


  function openApplication(event) {
    event.preventDefault();
    event.stopPropagation();

    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    if (!isCandidate) {
      return;
    }

    setError("");
    setOpen(true);
  }


  async function handleSubmit(event) {
    event.preventDefault();

    setBusy(true);
    setError("");
    setMessage("");

    try {

      const result = await applyForJob(
        id,
        selectedResume,
        coverLetter
      );

      if (!result.success) {
        setError(result.message);
        return;
      }

      setMessage(result.message);
      setOpen(false);

    } catch (error) {

      setError(error.message);

    } finally {

      setBusy(false);
    }
  }


  if (isAuthenticated && !isCandidate) {
    return null;
  }


  return (

    <div className="space-y-3">

      <button
        type="button"
        disabled={applied || loading || busy || !id}
        onClick={openApplication}
        className={`
          w-full px-5 py-3.5 rounded-xl
          inline-flex items-center justify-center gap-2
          font-semibold disabled:opacity-60
          ${
            applied
              ? "bg-green-50 text-green-700"
              : "bg-[#795478] text-white hover:bg-[#684566]"
          }
          ${className}
        `}
      >

        {applied
          ? <CheckCircle2 size={19} />
          : <Send size={19} />}

        {loading
          ? "Loading..."
          : applied
            ? "Already applied"
            : "Apply now"}

      </button>


      {message && (

        <p
          role="status"
          className="text-sm text-green-700"
        >
          {message}
        </p>

      )}


      {resourceError && (

        <p
          role="alert"
          className="text-sm text-red-600"
        >
          {resourceError}
        </p>

      )}


      {open && (

        <div
          className="fixed inset-0 z-50 bg-black/40
          flex items-center justify-center p-5"
          onClick={(event) => event.stopPropagation()}
        >

          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="application-title"
            className="bg-white rounded-3xl w-full max-w-lg p-7"
          >

            <div className="flex justify-between items-center mb-6">

              <h2
                id="application-title"
                className="font-serif text-2xl text-[#493448]"
              >
                Apply for this job
              </h2>

              <button
                type="button"
                aria-label="Close application"
                onClick={() => setOpen(false)}
                disabled={busy}
              >
                <X size={22} />
              </button>

            </div>


            {error && (

              <div
                role="alert"
                className="bg-red-50 text-red-700 p-3 rounded-xl mb-5"
              >
                {error}
              </div>

            )}


            {myResumes.length === 0 ? (

              <div className="space-y-5">

                <p className="text-[#796A79]">
                  Create a resume before submitting
                  your application.
                </p>

                <Link
                  to="/candidate/resumes"
                  className="inline-block bg-[#795478] text-white rounded-xl px-5 py-3"
                >
                  Create resume
                </Link>

              </div>

            ) : (

              <form
                className="space-y-5"
                onSubmit={handleSubmit}
              >

                <label className="block">

                  Select resume

                  <select
                    required
                    value={selectedResume}
                    onChange={(event) =>
                      setResumeId(
                        event.target.value
                      )
                    }
                    className="w-full mt-2 p-3 rounded-xl border border-[#E8DFF5] bg-[#FFF8FA]"
                  >

                    {myResumes.map((resume) => (

                      <option
                        key={resume.resume_id}
                        value={resume.resume_id}
                      >
                        {resume.resume_title}
                      </option>

                    ))}

                  </select>

                </label>


                <label className="block">

                  Cover letter

                  <textarea
                    value={coverLetter}
                    onChange={(event) =>
                      setCoverLetter(
                        event.target.value
                      )
                    }
                    maxLength={3000}
                    rows={5}
                    placeholder="Tell the recruiter why you are interested in this position."
                    className="w-full mt-2 rounded-xl border border-[#E8DFF5] bg-[#FFF8FA] p-3"
                  />

                </label>


                <button
                  type="submit"
                  disabled={busy}
                  className="w-full bg-[#795478] text-white rounded-xl py-3.5 font-semibold disabled:opacity-50"
                >
                  {busy
                    ? "Submitting..."
                    : "Submit application"}
                </button>

              </form>

            )}

          </section>

        </div>

      )}

    </div>
  );
}