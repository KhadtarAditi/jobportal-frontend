
import { useState } from "react";
import { Link } from "react-router-dom";

import {
  CalendarDays,
  Clock,
  Video,
  MapPin,
  Building2,
  BriefcaseBusiness,
  Plus,
  Search,
  Pencil,
  CheckCircle2,
  XCircle,
  X,
  Save,
  AlertCircle,
  ExternalLink,
} from "lucide-react";

import useAuth from "../hooks/useAuth";
import useJobs from "../hooks/useJobs";
import useInterviews from "../hooks/useInterviews";

const inputClass =
  "w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const emptyForm = {
  application_id: "",
  interview_date: "",
  interview_type: "Technical",
  interview_mode: "Online",
  meeting_link: "",
};

function statusColor(status) {
  switch (status) {
    case "Scheduled":
      return "bg-blue-100 text-blue-700";

    case "Completed":
      return "bg-green-100 text-green-700";

    case "Cancelled":
      return "bg-red-100 text-red-700";

    default:
      return "bg-slate-100 text-slate-600";
  }
}

function formatDate(value) {
  if (!value) return "Unavailable";

  const date = new Date(value.replace(" ", "T"));

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatTime(value) {
  if (!value) return "Unavailable";

  const date = new Date(value.replace(" ", "T"));

  if (Number.isNaN(date.getTime())) {
    return "Unavailable";
  }

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function safeMeetingLink(value) {
  try {
    const url = new URL(value);

    return ["http:", "https:"].includes(url.protocol)
      ? url.href
      : null;
  } catch {
    return null;
  }
}

function StatCard({ label, value, icon: Icon, color }) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center gap-4">

      <div className={`rounded-xl p-3 ${color}`}>
        <Icon size={25} />
      </div>

      <div>

        <p className="text-sm text-slate-500">
          {label}
        </p>

        <h2 className="text-2xl font-bold">
          {value}
        </h2>

      </div>

    </div>
  );
}

export default function Interviews() {
  const { isCandidate, isRecruiter } = useAuth();
  const { database } = useJobs();

  const {
    myInterviews,
    eligibleApplications,
    scheduleInterview,
    rescheduleInterview,
    updateInterviewStatus,
  } = useInterviews();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [completingId, setCompletingId] = useState(null);
  const [feedback, setFeedback] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function getApplicationDetails(applicationId) {
    const application = database.applications.find(
      (item) => item.application_id === applicationId
    );

    const job = database.jobs.find(
      (item) => item.job_id === application?.job_id
    );

    const company = database.companies.find(
      (item) => item.company_id === job?.company_id
    );

    const seeker = database.job_seekers.find(
      (item) => item.seeker_id === application?.seeker_id
    );

    return { application, job, company, seeker };
  }

  const records = myInterviews.map((interview) => ({
    ...interview,
    ...getApplicationDetails(interview.application_id),
  }));

  const filteredInterviews = records
    .filter((item) => {
      const keyword = search.trim().toLowerCase();

      const matchesSearch = [
        item.job?.job_title,
        item.company?.company_name,
        item.seeker?.first_name,
        item.seeker?.last_name,
        item.interview_type,
        item.interview_mode,
      ].some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(keyword)
      );

      const matchesStatus =
        statusFilter === "All" ||
        item.interview_status === statusFilter;

      return matchesSearch && matchesStatus;
    })
    .sort((a, b) =>
      String(a.interview_date).localeCompare(
        String(b.interview_date)
      )
    );

  const scheduledCount = records.filter(
    (item) => item.interview_status === "Scheduled"
  ).length;

  const completedCount = records.filter(
    (item) => item.interview_status === "Completed"
  ).length;

  const cancelledCount = records.filter(
    (item) => item.interview_status === "Cancelled"
  ).length;

  function openScheduleForm() {
    setEditingId(null);
    setCompletingId(null);
    setForm({ ...emptyForm });
    setMessage("");
    setError("");
    setShowForm(true);
  }

  function openRescheduleForm(interview) {
    setEditingId(interview.interview_id);
    setCompletingId(null);

    setForm({
      application_id: String(interview.application_id),
      interview_date: interview.interview_date
        .replace(" ", "T")
        .slice(0, 16),
      interview_type: interview.interview_type,
      interview_mode: interview.interview_mode,
      meeting_link: interview.meeting_link || "",
    });

    setMessage("");
    setError("");
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm({ ...emptyForm });
    setError("");
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "interview_mode" &&
      value === "Offline"
        ? { meeting_link: "" }
        : {}),
    }));

    setError("");
  }

  function handleSubmit(event) {
    event.preventDefault();

    const result =
      editingId !== null
        ? rescheduleInterview(editingId, form)
        : scheduleInterview(form);

    if (!result.success) {
      setError(result.message);
      return;
    }

    closeForm();
    setMessage(result.message);
  }

  function cancelInterview(interviewId) {
    setError("");
    setMessage("");

    if (!window.confirm("Cancel this interview?")) {
      return;
    }

    const result = updateInterviewStatus(
      interviewId,
      "Cancelled"
    );

    if (result.success) {
      setMessage(result.message);
    } else {
      setError(result.message);
    }
  }

  function openCompletionForm(interviewId) {
    setCompletingId(interviewId);
    setShowForm(false);
    setFeedback("");
    setError("");
    setMessage("");
  }

  function completeInterview(event) {
    event.preventDefault();

    const result = updateInterviewStatus(
      completingId,
      "Completed",
      feedback
    );

    if (!result.success) {
      setError(result.message);
      return;
    }

    setCompletingId(null);
    setFeedback("");
    setMessage(result.message);
  }

  return (
    <div className="space-y-7">

      {/* PAGE HEADER */}

      <div className="flex flex-wrap justify-between items-center gap-4">

        <div>

          <h1 className="text-3xl font-bold text-slate-900">
            {isCandidate
              ? "My Interviews"
              : "Manage Interviews"}
          </h1>

          <p className="text-slate-500 mt-2">
            {isCandidate
              ? "View and track your scheduled interviews."
              : "Schedule and manage candidate interviews."}
          </p>

        </div>

        {isRecruiter && (
          <button
            type="button"
            onClick={openScheduleForm}
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl font-semibold flex items-center gap-2"
          >
            <Plus size={20} />
            Schedule Interview
          </button>
        )}

      </div>

      {/* STATISTICS */}

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">

        <StatCard
          label="Total Interviews"
          value={records.length}
          icon={CalendarDays}
          color="bg-blue-100 text-blue-600"
        />

        <StatCard
          label="Scheduled"
          value={scheduledCount}
          icon={Clock}
          color="bg-amber-100 text-amber-600"
        />

        <StatCard
          label="Completed"
          value={completedCount}
          icon={CheckCircle2}
          color="bg-green-100 text-green-600"
        />

        <StatCard
          label="Cancelled"
          value={cancelledCount}
          icon={XCircle}
          color="bg-red-100 text-red-600"
        />

      </div>

      {/* SUCCESS AND ERROR MESSAGES */}

      {message && (
        <div
          role="status"
          className="bg-green-50 border border-green-200 text-green-700 rounded-xl p-4 flex items-center gap-3"
        >
          <CheckCircle2 size={22} />
          {message}
        </div>
      )}

      {error && !showForm && completingId === null && (
        <div
          role="alert"
          className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 flex items-center gap-3"
        >
          <AlertCircle size={22} />
          {error}
        </div>
      )}

      {/* SCHEDULE / RESCHEDULE FORM */}

      {isRecruiter && showForm && (
        <section className="bg-white border border-slate-200 rounded-2xl p-6">

          <div className="flex justify-between items-center mb-6">

            <h2 className="text-xl font-bold">
              {editingId !== null
                ? "Reschedule Interview"
                : "Schedule New Interview"}
            </h2>

            <button
              type="button"
              aria-label="Close form"
              onClick={closeForm}
              className="p-2 rounded-lg hover:bg-slate-100"
            >
              <X size={22} />
            </button>

          </div>

          {editingId === null &&
          eligibleApplications.length === 0 ? (
            <div className="bg-blue-50 rounded-xl p-6 text-center">

              <p className="font-semibold text-blue-700">
                No eligible applications available.
              </p>

              <p className="text-sm text-slate-600 mt-2">
                Shortlist a candidate without an existing
                scheduled interview first.
              </p>

              <Link
                to="/recruiter/applications"
                className="inline-block mt-4 text-blue-700 font-semibold underline"
              >
                Manage Applications
              </Link>

            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="space-y-5"
            >

              {editingId === null && (
                <label className="block">

                  <span className="block text-sm font-semibold mb-2">
                    Select Application *
                  </span>

                  <select
                    name="application_id"
                    value={form.application_id}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  >

                    <option value="">
                      Choose an application
                    </option>

                    {eligibleApplications.map(
                      (application) => {
                        const { job, seeker } =
                          getApplicationDetails(
                            application.application_id
                          );

                        return (
                          <option
                            key={application.application_id}
                            value={application.application_id}
                          >
                            #{application.application_id}
                            {" - "}
                            {seeker?.first_name}
                            {" "}
                            {seeker?.last_name}
                            {" - "}
                            {job?.job_title}
                          </option>
                        );
                      }
                    )}

                  </select>

                </label>
              )}

              <div className="grid md:grid-cols-2 gap-5">

                <label className="block">

                  <span className="block text-sm font-semibold mb-2">
                    Interview Date and Time *
                  </span>

                  <input
                    type="datetime-local"
                    name="interview_date"
                    value={form.interview_date}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  />

                </label>

                <label className="block">

                  <span className="block text-sm font-semibold mb-2">
                    Interview Type *
                  </span>

                  <select
                    name="interview_type"
                    value={form.interview_type}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="Technical">
                      Technical
                    </option>

                    <option value="HR">
                      HR
                    </option>

                    <option value="Managerial">
                      Managerial
                    </option>
                  </select>

                </label>

                <label className="block">

                  <span className="block text-sm font-semibold mb-2">
                    Interview Mode *
                  </span>

                  <select
                    name="interview_mode"
                    value={form.interview_mode}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="Online">
                      Online
                    </option>

                    <option value="Offline">
                      Offline
                    </option>
                  </select>

                </label>

                {form.interview_mode === "Online" && (
                  <label className="block">

                    <span className="block text-sm font-semibold mb-2">
                      Meeting Link (Optional)
                    </span>

                    <input
                      type="url"
                      name="meeting_link"
                      value={form.meeting_link}
                      onChange={handleChange}
                      placeholder="https://example.com/demo-interview"
                      className={inputClass}
                    />

                  </label>
                )}

              </div>

              {form.interview_mode === "Offline" && (
                <p className="bg-slate-50 rounded-xl p-4 text-sm text-slate-600">
                  Offline interview location must be
                  coordinated separately. The current
                  interview schema has no venue field.
                </p>
              )}

              {error && (
                <div
                  role="alert"
                  className="bg-red-50 text-red-700 rounded-xl p-4"
                >
                  {error}
                </div>
              )}

              <div className="flex justify-end gap-3">

                <button
                  type="button"
                  onClick={closeForm}
                  className="border border-slate-300 px-5 py-3 rounded-xl font-medium"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="bg-blue-600 text-white px-5 py-3 rounded-xl font-semibold flex items-center gap-2"
                >
                  <Save size={18} />

                  {editingId !== null
                    ? "Save Changes"
                    : "Schedule Interview"}
                </button>

              </div>

            </form>
          )}

        </section>
      )}

      {/* COMPLETE INTERVIEW FORM */}

      {isRecruiter && completingId !== null && (
        <section className="bg-white border border-slate-200 rounded-2xl p-6">

          <h2 className="text-xl font-bold mb-5">
            Complete Interview
          </h2>

          <form
            onSubmit={completeInterview}
            className="space-y-5"
          >

            <label className="block">

              <span className="block text-sm font-semibold mb-2">
                Interview Feedback
              </span>

              <textarea
                rows={5}
                value={feedback}
                maxLength={2000}
                onChange={(event) =>
                  setFeedback(event.target.value)
                }
                placeholder="Enter feedback about the interview..."
                className={inputClass}
              />

              <span className="block text-right text-xs text-slate-400 mt-1">
                {feedback.length}/2000
              </span>

            </label>

            {error && (
              <div
                role="alert"
                className="bg-red-50 text-red-700 rounded-xl p-4"
              >
                {error}
              </div>
            )}

            <div className="flex justify-end gap-3">

              <button
                type="button"
                onClick={() => {
                  setCompletingId(null);
                  setError("");
                }}
                className="border border-slate-300 px-5 py-3 rounded-xl"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="bg-green-600 text-white px-5 py-3 rounded-xl font-semibold flex items-center gap-2"
              >
                <CheckCircle2 size={18} />
                Mark Completed
              </button>

            </div>

          </form>

        </section>
      )}

      {/* SEARCH AND FILTER */}

      <section className="bg-white border border-slate-200 rounded-2xl p-5">

        <div className="grid md:grid-cols-3 gap-4">

          <div className="relative md:col-span-2">

            <Search
              size={20}
              className="absolute left-4 top-3.5 text-slate-400"
            />

            <input
              type="search"
              aria-label="Search interviews"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search interviews..."
              className={`${inputClass} pl-12`}
            />

          </div>

          <select
            aria-label="Filter interview status"
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
            className={inputClass}
          >
            <option value="All">All Statuses</option>
            <option value="Scheduled">Scheduled</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>

        </div>

      </section>

      <p className="text-sm text-slate-500">
        Showing {filteredInterviews.length} of{" "}
        {records.length} interviews
      </p>

      {/* INTERVIEW CARDS */}

      {filteredInterviews.length === 0 ? (
        <section className="bg-white border border-slate-200 rounded-2xl p-12 text-center">

          <CalendarDays
            size={55}
            className="mx-auto text-slate-300 mb-5"
          />

          <h2 className="text-xl font-bold">
            No interviews found
          </h2>

          <p className="text-slate-500 mt-3">
            Scheduled interviews will appear here.
          </p>

        </section>
      ) : (
        <div className="grid xl:grid-cols-2 gap-5">

          {filteredInterviews.map((item) => (
            <article
              key={item.interview_id}
              className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5"
            >

              <div className="flex items-start gap-4">

                <div className="bg-blue-50 text-blue-600 p-3 rounded-xl">
                  <Building2 size={26} />
                </div>

                <div className="flex-1 min-w-0">

                  <h2 className="text-lg font-bold break-words">
                    {item.job?.job_title ||
                      "Job unavailable"}
                  </h2>

                  <p className="text-sm text-slate-500 mt-1">
                    {item.company?.company_name ||
                      "Company unavailable"}
                  </p>

                </div>

                <span
                  className={`text-xs font-semibold rounded-full px-3 py-1 ${statusColor(
                    item.interview_status
                  )}`}
                >
                  {item.interview_status}
                </span>

              </div>

              {isRecruiter && (
                <div className="bg-slate-50 rounded-xl p-4">

                  <p className="text-xs text-slate-500">
                    Candidate
                  </p>

                  <p className="font-semibold mt-1">
                    {item.seeker
                      ? `${item.seeker.first_name} ${item.seeker.last_name}`
                      : "Candidate unavailable"}
                  </p>

                </div>
              )}

              <div className="space-y-4 text-sm text-slate-600">

                <div className="flex items-center gap-3">

                  <CalendarDays size={19} />

                  {formatDate(item.interview_date)}

                </div>

                <div className="flex items-center gap-3">

                  <Clock size={19} />

                  {formatTime(item.interview_date)}

                </div>

                <div className="flex items-center gap-3">

                  <BriefcaseBusiness size={19} />

                  {item.interview_type} Interview

                </div>

                <div className="flex items-center gap-3">

                  {item.interview_mode === "Online"
                    ? <Video size={19} />
                    : <MapPin size={19} />}

                  {item.interview_mode} Interview

                </div>

              </div>

              {item.interview_mode === "Online" &&
                item.interview_status === "Scheduled" && (
                  <div className="bg-blue-50 rounded-xl p-4">

                    {safeMeetingLink(item.meeting_link) ? (
                      <a
                        href={safeMeetingLink(item.meeting_link)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-700 font-semibold text-sm flex items-center gap-2"
                      >
                        <ExternalLink size={17} />
                        Open Meeting Link
                      </a>
                    ) : (
                      <p className="text-sm text-slate-600">
                        Meeting link not available yet.
                      </p>
                    )}

                  </div>
                )}

              {item.interview_status === "Completed" && (
                <div className="bg-green-50 rounded-xl p-4">

                  <p className="font-semibold text-green-700">
                    Interview Feedback
                  </p>

                  <p className="text-sm text-slate-600 mt-2 whitespace-pre-wrap break-words">
                    {item.feedback ||
                      "No feedback provided."}
                  </p>

                </div>
              )}

              <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-4">

                {item.job && (
                  <Link
                    to={`/jobs/${item.job.job_id}`}
                    className="bg-blue-50 text-blue-700 px-4 py-2 rounded-lg text-sm font-medium"
                  >
                    View Job
                  </Link>
                )}

                {isRecruiter &&
                  item.interview_status === "Scheduled" && (
                    <>

                      <button
                        type="button"
                        onClick={() =>
                          openRescheduleForm(item)
                        }
                        className="bg-blue-50 text-blue-700 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2"
                      >
                        <Pencil size={16} />
                        Reschedule
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          openCompletionForm(
                            item.interview_id
                          )
                        }
                        className="bg-green-50 text-green-700 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2"
                      >
                        <CheckCircle2 size={16} />
                        Complete
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          cancelInterview(item.interview_id)
                        }
                        className="bg-red-50 text-red-600 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2"
                      >
                        <XCircle size={16} />
                        Cancel
                      </button>

                    </>
                  )}

              </div>

            </article>
          ))}

        </div>
      )}

      <p className="text-xs text-slate-500">
        Academic demonstration only. Interview schedules
        use browser-local date and time. Changes are stored
        locally. No actual meeting invitations are sent.
      </p>

    </div>
  );
}
