import { useState } from "react";

import { Link } from "react-router-dom";

import {
  Download,
  FileText,
  GraduationCap,
  ArrowRight,
  CalendarDays,
  LoaderCircle,
  CheckCircle2,
} from "lucide-react";

import useAuth from "../hooks/useAuth";
import useJobs from "../hooks/useJobs";

import useApiResource, {
  asList,
} from "../hooks/useApiResource";

import { apiRequest } from "../api/client";

const statuses = [
  "Applied",
  "Under Review",
  "Shortlisted",
  "Selected",
  "Rejected",
];

const stages = [
  "Applied",
  "Under Review",
  "Shortlisted",
  "Interview Scheduled",
  "Selected",
];

function statusClass(status) {
  if (["Selected", "Shortlisted"].includes(status)) {
    return "bg-green-50 text-green-700";
  }

  if (status === "Rejected") {
    return "bg-red-50 text-red-700";
  }

  if (status === "Under Review") {
    return "bg-amber-50 text-amber-700";
  }

  return "bg-[#E8DFF5] text-[#795478]";
}


// APPLICATION PROGRESS

function ApplicationProgress({ status }) {

  if (status === "Rejected") {
    return (
      <div className="bg-red-50/80 rounded-xl p-4 text-sm text-red-700">
        This application was not selected.
      </div>
    );
  }

  const currentStage = stages.indexOf(status);

  if (currentStage === -1) {
    return null;
  }

  return (
    <section className="rounded-2xl bg-[#FFF8FA]/80 border border-[#E8DFF5] p-4">

      <h3 className="font-medium text-sm mb-5">
        Application progress
      </h3>

      <div className="relative h-1.5 bg-[#E8DFF5] rounded-full mb-5 overflow-hidden">

        <div
          className="h-full rounded-full bg-gradient-to-r from-[#D5B5D8] to-[#795478] transition-all duration-700"
          style={{
            width: `${(currentStage / (stages.length - 1)) * 100}%`,
          }}
        />

      </div>

      <div className="grid grid-cols-5 gap-1">

        {stages.map((stage, index) => {

          const active = index === currentStage;

          return (
            <div
              key={stage}
              aria-current={active ? "step" : undefined}
              className="flex flex-col items-center gap-2 text-center"
            >

              <div
                className={`w-4 h-4 rounded-full border-2 transition-all duration-300 ${
                  active
                    ? "bg-[#795478] border-[#795478] ring-4 ring-[#D5B5D8]/40"
                    : "bg-white border-[#D5B5D8]"
                }`}
              />

              <span
                className={`text-[10px] sm:text-xs ${
                  active
                    ? "text-[#795478] font-semibold"
                    : "text-[#796A79]"
                }`}
              >
                {stage}
              </span>

            </div>
          );

        })}

      </div>

      <p className="mt-4 text-center text-xs text-[#796A79]">
        Current stage: {status}
      </p>

    </section>
  );
}


// APPLICATION CARD

function ApplicationCard({
  item,
  recruiterMode,
  busy,
  onUpdate,
}) {

  const [status, setStatus] = useState(
    item.application_status
  );

  const [notes, setNotes] = useState(
    item.recruiter_notes || ""
  );

  const [downloading, setDownloading] =
    useState(false);

  const [downloadError, setDownloadError] =
    useState("");

  const availableStatuses = Array.from(
    new Set([
      ...statuses,
      item.application_status,
    ].filter(Boolean))
  );


  // AUTHENTICATED RESUME DOWNLOAD

  async function downloadResume() {

    setDownloading(true);
    setDownloadError("");

    try {

      const blob = await apiRequest(
        `/recruiter/applications/${item.application_id}/resume/download/`,
        {
          responseType: "blob",
        }
      );

      if (blob.type !== "application/pdf") {
        throw new Error(
          "The downloaded document is not a PDF."
        );
      }

      const objectUrl = URL.createObjectURL(blob);

      const name = [
        item.first_name,
        item.last_name,
        "Resume",
      ]
        .filter(Boolean)
        .join("_")
        .replace(/[^a-zA-Z0-9_-]/g, "_");

      const link = document.createElement("a");

      link.href = objectUrl;

      link.download = `${name || "Candidate_Resume"}.pdf`;

      document.body.appendChild(link);

      link.click();

      link.remove();

      window.setTimeout(() => {
        URL.revokeObjectURL(objectUrl);
      }, 10000);

    } catch (error) {

      setDownloadError(
        error.status === 404
          ? "No uploaded PDF is available for this application."
          : error.message
      );

    } finally {

      setDownloading(false);

    }
  }


  return (

    <article className="pastel-card bg-white/80 backdrop-blur-xl border border-[#E8DFF5] rounded-3xl p-6 space-y-5">

      {/* APPLICATION HEADER */}

      <div className="flex flex-wrap items-start justify-between gap-3">

        <div>

          <h2 className="text-xl font-semibold">
            {item.job_title}
          </h2>

          <p className="mt-1 text-[#796A79]">

            {recruiterMode
              ? `${item.first_name || ""} ${item.last_name || ""}`
              : item.company_name}

          </p>

        </div>

        <span
          className={`text-sm px-3 py-1.5 rounded-full ${statusClass(
            item.application_status
          )}`}
        >
          {item.application_status}
        </span>

      </div>


      {/* APPLICATION DATE */}

      <div className="flex items-center gap-2 text-sm text-[#796A79]">

        <CalendarDays size={16} />

        Applied: {item.applied_at?.slice(0, 10) || "Not specified"}

      </div>


      {/* COVER LETTER */}

      {item.cover_letter && (

        <div className="rounded-xl bg-[#FFF8FA]/80 p-4">

          <p className="font-medium text-sm mb-2">
            Cover letter
          </p>

          <p className="text-[#796A79] whitespace-pre-wrap break-words text-sm">
            {item.cover_letter}
          </p>

        </div>

      )}


      {recruiterMode ? (

        <form
          className="space-y-5 border-t border-[#E8DFF5] pt-5"

          onSubmit={(event) => {

            event.preventDefault();

            onUpdate(
              item.application_id,
              status,
              notes,
              item.application_status
            );

          }}
        >

          {/* CANDIDATE QUALIFICATION */}

          <div className="bg-[#FFF8FA]/80 rounded-2xl p-4 space-y-5">

            <div className="flex items-start gap-3">

              <div className="bg-[#E8DFF5] text-[#795478] rounded-xl p-3">
                <GraduationCap size={21} />
              </div>

              <div>

                <p className="font-medium">
                  Qualification
                </p>

                <p className="text-sm text-[#796A79] mt-1">
                  {item.qualification || "Not specified"}
                </p>

              </div>

            </div>


            {/* RESUME INFORMATION */}

            <div className="flex items-start gap-3">

              <div className="bg-[#F4DCE5] text-[#795478] rounded-xl p-3">
                <FileText size={21} />
              </div>

              <div className="min-w-0 flex-1">

                <p className="font-medium">
                  Resume
                </p>

                <p className="text-sm text-[#796A79] mt-1 break-words">
                  {item.resume_title || "Not specified"}
                </p>

                {item.resume_summary && (

                  <p className="text-sm mt-2 text-[#796A79] whitespace-pre-wrap break-words">
                    {item.resume_summary}
                  </p>

                )}

              </div>

            </div>


            {/* DOWNLOAD BUTTON */}

            <button
              type="button"
              disabled={busy || downloading}
              onClick={downloadResume}
              className="w-full flex items-center justify-center gap-2 rounded-xl border border-[#D5B5D8] bg-white/80 hover:bg-[#E8DFF5] text-[#795478] px-5 py-3 font-medium disabled:opacity-50"
            >

              {downloading ? (
                <LoaderCircle
                  size={18}
                  className="motion-safe:animate-spin"
                />
              ) : (
                <Download size={18} />
              )}

              {downloading
                ? "Downloading..."
                : "Download candidate resume"}

            </button>

            {downloadError && (

              <p
                role="alert"
                className="text-sm text-red-600 bg-red-50 rounded-xl p-3"
              >
                {downloadError}
              </p>

            )}

          </div>


          {/* UPDATE APPLICATION STATUS */}

          <label className="block">

            Application status

            <select
              value={status}
              disabled={busy}
              onChange={(event) =>
                setStatus(event.target.value)
              }
              className="w-full mt-2 p-3 rounded-xl border border-[#E8DFF5] bg-white/80"
            >

              {availableStatuses.map((value) => (

                <option key={value} value={value}>
                  {value}
                </option>

              ))}

            </select>

          </label>


          {/* RECRUITER NOTES */}

          <label className="block">

            Recruiter notes

            <textarea
              rows={3}
              value={notes}
              disabled={busy}
              onChange={(event) =>
                setNotes(event.target.value)
              }
              className="w-full mt-2 p-3 rounded-xl border border-[#E8DFF5] bg-white/80"
            />

          </label>


          <button
            type="submit"
            disabled={busy || downloading}
            className="inline-flex items-center gap-2 bg-[#795478] hover:bg-[#674566] text-white px-5 py-3 rounded-xl disabled:opacity-50"
          >

            {busy && (
              <LoaderCircle
                size={18}
                className="motion-safe:animate-spin"
              />
            )}

            {busy ? "Updating..." : "Update application"}

          </button>

        </form>

      ) : (

        <>

          {/* CANDIDATE PROGRESS */}

          <ApplicationProgress
            status={item.application_status}
          />

          <Link
            to={`/jobs/${item.job_id}`}
            className="inline-flex items-center gap-2 text-[#795478] font-medium"
          >

            View job details

            <ArrowRight size={17} />

          </Link>

        </>

      )}

    </article>
  );
}


// MAIN APPLICATIONS PAGE

export default function Applications() {

  const {
    isRecruiter,
    currentUser,
  } = useAuth();

  const { refreshDatabase } = useJobs();

  const prefix = isRecruiter
    ? "/recruiter"
    : "/candidate";

  const resource = useApiResource(
    `${prefix}/applications/`,
    true,
    currentUser?.user_id
  );

  const records = asList(resource.data);

  const [filter, setFilter] = useState("All");

  const [busy, setBusy] = useState(false);

  const [message, setMessage] = useState("");

  const [error, setError] = useState("");


  const filters = Array.from(
    new Set([
      "All",
      ...statuses,
      ...records.map(
        (item) => item.application_status
      ).filter(Boolean),
    ])
  );


  const filtered = records.filter(
    (item) =>
      filter === "All" ||
      item.application_status === filter
  );


  async function updateApplication(
    applicationId,
    applicationStatus,
    notes,
    previousStatus
  ) {

    if (!isRecruiter) return;

    setBusy(true);
    setMessage("");
    setError("");

    try {

      const body = {
        recruiter_notes: notes,
      };

      if (applicationStatus !== previousStatus) {
        body.application_status = applicationStatus;
      }

      await apiRequest(
        `/recruiter/applications/${applicationId}/`,
        {
          method: "PATCH",
          body,
        }
      );

      resource.refresh();

      refreshDatabase();

      setMessage(
        "Application updated successfully."
      );

    } catch (error) {

      setError(error.message);

    } finally {

      setBusy(false);

    }
  }


  return (

    <main className="space-y-7 text-[#493448]">

      {/* PAGE HEADER */}

      <section className="rounded-3xl bg-[#E8DFF5]/70 backdrop-blur-xl p-7 md:p-9">

        <h1 className="font-serif text-3xl md:text-4xl">

          {isRecruiter
            ? "Manage applications"
            : "My applications"}

        </h1>

        <p className="mt-2 text-[#796A79]">

          {isRecruiter
            ? "Review candidates and manage their hiring status."
            : "Track the progress of your job applications."}

        </p>

      </section>


      {/* TOTAL APPLICATIONS */}

      <section className="pastel-card bg-white/75 backdrop-blur-xl rounded-2xl p-6">

        <p className="text-[#795478]">
          Total applications
        </p>

        <p className="text-4xl font-semibold mt-2">

          {resource.loading || resource.error
            ? "—"
            : records.length}

        </p>

      </section>


      {/* FILTERS */}

      <div className="flex flex-wrap gap-2">

        {filters.map((value) => (

          <button
            type="button"
            key={value}
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
            className={`px-4 py-2 rounded-full border transition-all duration-300 ${
              filter === value
                ? "bg-[#795478] text-white border-[#795478]"
                : "bg-white/75 border-[#E8DFF5] text-[#795478] hover:bg-[#E8DFF5]"
            }`}
          >
            {value}
          </button>

        ))}

      </div>


      {/* SUCCESS AND ERROR MESSAGES */}

      {message && (

        <div
          role="status"
          className="flex items-center gap-3 bg-green-50/90 text-green-700 rounded-xl p-4 motion-safe:animate-[jp-fade-up_400ms_ease]"
        >

          <CheckCircle2 size={20} />

          {message}

        </div>

      )}


      {(error || resource.error) && (

        <div
          role="alert"
          className="bg-red-50 text-red-700 rounded-xl p-4"
        >
          {error || resource.error}
        </div>

      )}


      {/* ANIMATED LOADING SKELETONS */}

      {resource.loading ? (

        <section
          role="status"
          aria-label="Loading applications"
          className="grid xl:grid-cols-2 gap-5"
        >

          {[1, 2].map((value) => (

            <div
              key={value}
              className="bg-white/75 border border-[#E8DFF5] rounded-3xl p-6 space-y-5 motion-safe:animate-pulse"
            >

              <div className="h-6 w-1/2 bg-[#E8DFF5] rounded-lg" />

              <div className="h-4 w-1/3 bg-[#F4DCE5] rounded-lg" />

              <div className="h-24 bg-[#FFF8FA] rounded-xl" />

              <div className="h-4 w-2/3 bg-[#E8DFF5] rounded-lg" />

            </div>

          ))}

        </section>

      ) : !resource.error &&
        filtered.length === 0 ? (

        <div className="bg-white/75 backdrop-blur-xl border border-[#E8DFF5] rounded-3xl p-10 text-center">

          <p className="text-[#796A79]">
            No matching applications.
          </p>

          {!isRecruiter && (

            <Link
              to="/jobs"
              className="inline-flex items-center gap-2 mt-4 text-[#795478] font-semibold"
            >

              Explore jobs

              <ArrowRight size={18} />

            </Link>

          )}

        </div>

      ) : (

        <section className="grid xl:grid-cols-2 gap-5">

          {filtered.map((item) => (

            <ApplicationCard
              key={`${item.application_id}:${item.updated_at || ""}`}
              item={item}
              recruiterMode={isRecruiter}
              busy={busy}
              onUpdate={updateApplication}
            />

          ))}

        </section>

      )}

    </main>
  );
}