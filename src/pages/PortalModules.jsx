import { useState } from "react";

import {
  Plus,
  Pencil,
  Trash2,
  CalendarDays,
  BriefcaseBusiness,
  ClipboardList,
  Gift,
  Bell,
  Building2,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";

import useAuth from "../hooks/useAuth";
import useJobs from "../hooks/useJobs";

import useApiResource, {
  asList,
} from "../hooks/useApiResource";

import { apiRequest } from "../api/client";

const inputClass =
  "w-full rounded-xl border border-[#E4D6E4] bg-[#FFF8FA] px-4 py-3 text-[#352B39] outline-none focus:border-[#795478] focus:ring-2 focus:ring-[#E8DFF5]";

const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[#795478] px-5 py-3 font-medium text-white hover:bg-[#654365] disabled:opacity-50";

const secondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-[#D5B5D8] px-4 py-2 text-[#795478] hover:bg-[#FFF8FA] disabled:opacity-50";

const colors = {
  background: "#FFF8FA",
  pink: "#F4DCE5",
  lavender: "#E8DFF5",
  primary: "#795478",
};

function options(values) {
  return values.map((value) => ({
    value,
    label: value,
  }));
}

function getError(error) {
  return error?.message || String(error || "Something went wrong.");
}

function formatValue(value, type) {
  if (value === null || value === undefined || value === "") {
    return "Not specified";
  }

  if (type === "salary") {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(value));
  }

  if (type === "datetime") {
    const date = new Date(String(value).replace(" ", "T"));

    return Number.isNaN(date.getTime())
      ? String(value)
      : date.toLocaleString("en-IN");
  }

  return String(value);
}

function Field({ field, value, onChange }) {
  return (
    <label className="block">

      <span className="block text-sm font-semibold mb-2 text-[#352B39]">
        {field.label}
        {field.required && " *"}
      </span>

      {field.type === "select" ? (
        <select
          className={inputClass}
          value={value ?? ""}
          required={field.required}
          onChange={(event) => onChange(event.target.value)}
        >
          <option value="">Select an option</option>

          {(field.options || []).map((option) => (
            <option
              key={option.value}
              value={option.value}
            >
              {option.label}
            </option>
          ))}
        </select>
      ) : field.type === "textarea" ? (
        <textarea
          className={inputClass}
          rows={4}
          value={value ?? ""}
          required={field.required}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <input
          className={inputClass}
          type={field.type || "text"}
          value={value ?? ""}
          required={field.required}
          min={field.min}
          step={field.step}
          onChange={(event) => onChange(event.target.value)}
        />
      )}

    </label>
  );
}

function initialForm(fields, record = {}) {
  return Object.fromEntries(
    fields.map((field) => {
      let value = record[field.name] ?? field.defaultValue ?? "";

      if (field.type === "datetime-local" && value) {
        value = String(value)
          .replace(" ", "T")
          .slice(0, 16);
      }

      return [field.name, String(value)];
    })
  );
}

function StatusBadge({ value }) {
  const status = String(value || "");

  let className = "bg-[#E8DFF5] text-[#795478]";

  if (["Accepted", "Completed", "Selected"].includes(status)) {
    className = "bg-green-100 text-green-700";
  }

  if (["Declined", "Rejected", "Cancelled"].includes(status)) {
    className = "bg-red-100 text-red-700";
  }

  return (
    <span
      className={`rounded-full px-3 py-1.5 text-xs font-medium ${className}`}
    >
      {status}
    </span>
  );
}

function ResourcePage({
  title,
  description,
  endpoint,
  idKey,
  titleKey,
  icon: Icon,
  fields = [],
  createFields = [],
  editFields = [],
  allowCreate = false,
  allowEdit = false,
  allowDelete = false,
  statusKey,
  customActions,
  headerActions,
  objectResponse = false,
}) {
  const { currentUser } = useAuth();

  const { refreshDatabase } = useJobs();

  const {
    data,
    loading,
    error: loadError,
    refresh,
  } = useApiResource(
    endpoint,
    true,
    String(currentUser?.user_id || "")
  );

  const records = objectResponse
    ? data
      ? [data]
      : []
    : asList(data);

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const activeFields = editing ? editFields : createFields;

  const filteredRecords = records.filter((record) =>
    Object.values(record).some((value) =>
      String(value ?? "")
        .toLowerCase()
        .includes(search.toLowerCase())
    )
  );

  function openForm(record = null) {
    setEditing(record);

    setForm(
      initialForm(
        record ? editFields : createFields,
        record || {}
      )
    );

    setError("");
    setMessage("");
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditing(null);
    setForm({});
  }

  function refreshRecords() {
    refresh();
    refreshDatabase?.();
  }

  async function performAction(path, method, body, successMessage) {
    setBusy(true);
    setError("");
    setMessage("");

    try {
      await apiRequest(path, {
        method,
        ...(body !== undefined ? { body } : {}),
      });

      setMessage(successMessage);
      refreshRecords();

      return true;
    } catch (requestError) {
      setError(getError(requestError));
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const original = initialForm(
      activeFields,
      editing || {}
    );

    const payload = {};

    for (const field of activeFields) {
      const value = form[field.name] ?? "";

      if (editing && value === original[field.name]) {
        continue;
      }

      if (field.numeric) {
        payload[field.name] =
          value === "" ? null : Number(value);
      } else {
        payload[field.name] = value;
      }
    }

    if (editing && Object.keys(payload).length === 0) {
      closeForm();
      return;
    }

    if (payload.interview_date) {
      const date = new Date(payload.interview_date);

      if (
        Number.isNaN(date.getTime()) ||
        date.getTime() <= Date.now()
      ) {
        setError("Select a valid future interview date.");
        return;
      }
    }

    const path = editing
      ? `${endpoint}${editing[idKey]}/`
      : endpoint;

    const success = await performAction(
      path,
      editing ? "PATCH" : "POST",
      payload,
      editing
        ? "Record updated successfully."
        : title === "Manage Interviews"
          ? "Interview scheduled successfully."
          : "Record created successfully."
    );

    if (success) {
      closeForm();
    }
  }

  async function deleteRecord(record) {
    if (!window.confirm("Are you sure you want to delete this record?")) {
      return;
    }

    await performAction(
      `${endpoint}${record[idKey]}/`,
      "DELETE",
      undefined,
      "Record deleted successfully."
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-7">

      <section
        className="rounded-3xl p-6 md:p-8 flex flex-wrap items-center justify-between gap-5"
        style={{ backgroundColor: colors.lavender }}
      >
        <div className="flex items-center gap-4">

          <div className="rounded-2xl bg-white p-4 text-[#795478]">
            <Icon size={28} />
          </div>

          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-[#352B39]">
              {title}
            </h1>

            <p className="mt-2 text-sm text-[#795478]">
              {description}
            </p>
          </div>

        </div>

        {allowCreate && (
          <button
            type="button"
            className={primaryButton}
            onClick={() => openForm()}
            disabled={busy}
          >
            <Plus size={19} />
            Add new
          </button>
        )}
      </section>

      {message && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-green-700"
        >
          <CheckCircle2 size={20} />
          {message}
        </div>
      )}

      {(error || loadError) && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700"
        >
          {error || getError(loadError)}
        </div>
      )}

      {showForm && (
        <section className="rounded-2xl border border-[#E4D6E4] bg-white p-6">

          <h2 className="mb-6 text-xl font-semibold">
            {editing ? "Edit record" : "Create new record"}
          </h2>

          <form onSubmit={handleSubmit}>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              {activeFields.map((field) => (
                <Field
                  key={field.name}
                  field={field}
                  value={form[field.name]}
                  onChange={(value) =>
                    setForm((previous) => ({
                      ...previous,
                      [field.name]: value,
                    }))
                  }
                />
              ))}

            </div>

            <div className="flex justify-end gap-3 mt-6">

              <button
                type="button"
                onClick={closeForm}
                className={secondaryButton}
                disabled={busy}
              >
                Cancel
              </button>

              <button
                type="submit"
                className={primaryButton}
                disabled={busy}
              >
                {busy ? "Saving..." : "Save"}
              </button>

            </div>

          </form>

        </section>
      )}

      <section className="flex flex-wrap items-center gap-3">

        <input
          className={`${inputClass} flex-1 min-w-0`}
          placeholder="Search records..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <button
          type="button"
          className={secondaryButton}
          onClick={refreshRecords}
          disabled={loading || busy}
        >
          <RefreshCw size={17} />
          Refresh
        </button>

        {headerActions?.({
          performAction,
          busy,
        })}

      </section>

      <p className="text-sm text-[#795478]">
        Showing {filteredRecords.length} of {records.length} records
      </p>

      {loading ? (
        <div className="rounded-2xl bg-white border p-10 text-center text-[#795478]">
          Loading records...
        </div>
      ) : filteredRecords.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#E4D6E4] p-12 text-center">

          <Icon
            size={36}
            className="mx-auto mb-4 text-[#D5B5D8]"
          />

          <h2 className="font-semibold text-[#352B39]">
            No records found
          </h2>

        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

          {filteredRecords.map((record, index) => (
            <article
              key={record[idKey] ?? index}
              className="rounded-2xl border border-[#E4D6E4] bg-white p-6"
            >
              <div className="flex items-start justify-between gap-3">

                <div className="flex items-center gap-3">

                  <div
                    className="rounded-xl p-3 text-[#795478]"
                    style={{ backgroundColor: colors.pink }}
                  >
                    <Icon size={23} />
                  </div>

                  <h2 className="font-semibold text-lg text-[#352B39]">
                    {record[titleKey] || title}
                  </h2>

                </div>

                {statusKey && (
                  <StatusBadge value={record[statusKey]} />
                )}

              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">

                {fields.map((field) => (
                  <div
                    key={field.name}
                    className={field.fullWidth ? "sm:col-span-2" : ""}
                  >
                    <p className="text-xs text-[#795478] mb-1">
                      {field.label}
                    </p>

                    <p className="text-sm text-[#352B39] whitespace-pre-wrap break-words">
                      {formatValue(
                        record[field.name],
                        field.type
                      )}
                    </p>
                  </div>
                ))}

              </div>

              {(allowEdit || allowDelete || customActions) && (
                <div className="flex flex-wrap gap-3 border-t border-[#E4D6E4] mt-6 pt-5">

                  {allowEdit && (
                    <button
                      type="button"
                      className={secondaryButton}
                      onClick={() => openForm(record)}
                      disabled={busy}
                    >
                      <Pencil size={16} />
                      Edit
                    </button>
                  )}

                  {allowDelete && (
                    <button
                      type="button"
                      className="flex items-center gap-2 text-red-600 px-3 py-2 disabled:opacity-50"
                      onClick={() => deleteRecord(record)}
                      disabled={busy}
                    >
                      <Trash2 size={16} />
                      Delete
                    </button>
                  )}

                  {customActions?.(record, {
                    performAction,
                    busy,
                  })}

                </div>
              )}

            </article>
          ))}

        </div>
      )}

    </div>
  );
}


// =====================================================
// RECRUITER JOB MANAGEMENT
// =====================================================

export function ManageJobsPage() {
  const { database } = useJobs();

  const fields = [
    {
      name: "job_title",
      label: "Job title",
      required: true,
    },
    {
      name: "category_id",
      label: "Category",
      type: "select",
      numeric: true,
      required: true,
      options: (database.categories || []).map((item) => ({
        value: item.category_id,
        label: item.category_name,
      })),
    },
    {
      name: "job_description",
      label: "Job description",
      type: "textarea",
      required: true,
    },
    {
      name: "location",
      label: "Location",
      required: true,
    },
    {
      name: "salary",
      label: "Annual salary (INR)",
      type: "number",
      numeric: true,
      min: 0,
      required: true,
    },
    {
      name: "job_type",
      label: "Job type",
      type: "select",
      required: true,
      options: options([
        "Full-time",
        "Part-time",
        "Internship",
        "Contract",
        "Remote",
      ]),
      defaultValue: "Full-time",
    },
  ];

  return (
    <ResourcePage
      title="Manage Jobs"
      description="Create and manage your job listings."
      endpoint="/recruiter/jobs/"
      idKey="job_id"
      titleKey="job_title"
      icon={BriefcaseBusiness}
      allowCreate
      allowEdit
      allowDelete
      createFields={fields}
      editFields={fields}
      fields={[
        { name: "company_name", label: "Company" },
        { name: "category_name", label: "Category" },
        { name: "location", label: "Location" },
        { name: "job_type", label: "Job type" },
        {
          name: "salary",
          label: "Annual salary",
          type: "salary",
        },
        {
          name: "job_description",
          label: "Description",
          fullWidth: true,
        },
      ]}
    />
  );
}


// =====================================================
// INTERVIEWS
// =====================================================

export function InterviewsPage() {
  const { isRecruiter } = useAuth();

  const { database } = useJobs();

  const eligibleApplications = (
    database.applications || []
  ).filter(
    (application) =>
      String(application.application_status).toLowerCase() ===
        "shortlisted" &&
      !(database.interviews || []).some(
        (interview) =>
          String(interview.application_id) ===
            String(application.application_id) &&
          ["Scheduled", "Rescheduled"].includes(
            interview.interview_status
          )
      )
  );

  const interviewFields = [
    {
      name: "interview_date",
      label: "Interview date and time",
      type: "datetime-local",
      required: true,
    },
    {
      name: "interview_type",
      label: "Interview type",
      type: "select",
      required: true,
      options: options(["Technical", "HR", "Managerial"]),
      defaultValue: "Technical",
    },
    {
      name: "interview_mode",
      label: "Interview mode",
      type: "select",
      required: true,
      options: options(["Online", "Offline"]),
      defaultValue: "Online",
    },
    {
      name: "meeting_link",
      label: "Meeting link (optional)",
      type: "url",
    },
  ];

  const createFields = [
    {
      name: "application_id",
      label: "Candidate application",
      type: "select",
      numeric: true,
      required: true,
      options: eligibleApplications.map((item) => ({
        value: item.application_id,
        label: `#${item.application_id} - ${
          item.first_name || ""
        } ${item.last_name || ""} - ${
          item.job_title || "Application"
        }`,
      })),
    },
    ...interviewFields,
  ];

  const editFields = [
    ...interviewFields,
    {
      name: "interview_status",
      label: "Interview status",
      type: "select",
      required: true,
      options: options([
        "Scheduled",
        "Rescheduled",
        "Completed",
        "Cancelled",
      ]),
    },
    {
      name: "feedback",
      label: "Interview feedback",
      type: "textarea",
    },
  ];

  return (
    <ResourcePage
      title={isRecruiter ? "Manage Interviews" : "My Interviews"}
      description={
        isRecruiter
          ? "Schedule interviews for shortlisted candidates."
          : "View upcoming interviews and feedback."
      }
      endpoint={
        isRecruiter
          ? "/recruiter/interviews/"
          : "/candidate/interviews/"
      }
      idKey="interview_id"
      titleKey="job_title"
      icon={CalendarDays}
      statusKey="interview_status"
      allowCreate={isRecruiter}
      allowEdit={isRecruiter}
      createFields={createFields}
      editFields={editFields}
      fields={[
        { name: "application_id", label: "Application ID" },
        {
          name: "interview_date",
          label: "Interview date",
          type: "datetime",
        },
        { name: "interview_type", label: "Interview type" },
        { name: "interview_mode", label: "Interview mode" },
        {
          name: "meeting_link",
          label: "Meeting link",
          fullWidth: true,
        },
        {
          name: "feedback",
          label: "Feedback",
          fullWidth: true,
        },
      ]}
    />
  );
}


// =====================================================
// ASSESSMENTS
// =====================================================

export function AssessmentsPage() {
  const { isRecruiter, recruiter } = useAuth();

  const { database } = useJobs();

  const recruiterJobs = (database.jobs || []).filter(
    (job) =>
      String(job.recruiter_id) ===
      String(recruiter?.recruiter_id)
  );

  const fields = [
    {
      name: "job_id",
      label: "Job",
      type: "select",
      numeric: true,
      required: true,
      options: recruiterJobs.map((job) => ({
        value: job.job_id,
        label: job.job_title,
      })),
    },
    {
      name: "assessment_title",
      label: "Assessment title",
      required: true,
    },
    {
      name: "description",
      label: "Description",
      type: "textarea",
      required: true,
    },
    {
      name: "assessment_type",
      label: "Assessment type",
      type: "select",
      required: true,
      options: options([
        "Technical",
        "Aptitude",
        "Coding",
        "HR",
      ]),
      defaultValue: "Technical",
    },
    {
      name: "total_marks",
      label: "Total marks",
      type: "number",
      numeric: true,
      min: 1,
      defaultValue: 100,
      required: true,
    },
    {
      name: "passing_marks",
      label: "Passing marks",
      type: "number",
      numeric: true,
      min: 0,
      defaultValue: 60,
      required: true,
    },
    {
      name: "duration_minutes",
      label: "Duration in minutes",
      type: "number",
      numeric: true,
      min: 1,
      defaultValue: 45,
      required: true,
    },
  ];

  return (
    <ResourcePage
      title={
        isRecruiter ? "Manage Assessments" : "My Assessments"
      }
      description="View and manage recruitment assessments."
      endpoint={
        isRecruiter
          ? "/recruiter/assessments/"
          : "/candidate/assessments/"
      }
      idKey="assessment_id"
      titleKey="assessment_title"
      icon={ClipboardList}
      allowCreate={isRecruiter}
      allowEdit={isRecruiter}
      allowDelete={isRecruiter}
      createFields={fields}
      editFields={fields.filter(
        (field) => field.name !== "job_id"
      )}
      fields={[
        { name: "assessment_type", label: "Type" },
        { name: "total_marks", label: "Total marks" },
        { name: "passing_marks", label: "Passing marks" },
        { name: "duration_minutes", label: "Duration (minutes)" },
        {
          name: "description",
          label: "Description",
          fullWidth: true,
        },
      ]}
    />
  );
}


// =====================================================
// JOB OFFERS
// =====================================================

export function JobOffersPage() {
  const { isRecruiter } = useAuth();

  const { database } = useJobs();

  const selectedApplications = (
    database.applications || []
  ).filter(
    (application) =>
      application.application_status === "Selected" &&
      !(database.job_offers || []).some(
        (offer) =>
          String(offer.application_id) ===
          String(application.application_id)
      )
  );

  const createFields = [
    {
      name: "application_id",
      label: "Selected candidate",
      type: "select",
      numeric: true,
      required: true,
      options: selectedApplications.map((item) => ({
        value: item.application_id,
        label: `#${item.application_id} - ${
          item.first_name || ""
        } ${item.last_name || ""} - ${
          item.job_title || "Application"
        }`,
      })),
    },
    {
      name: "offered_salary",
      label: "Annual offered salary (INR)",
      type: "number",
      numeric: true,
      min: 1,
      required: true,
    },
    {
      name: "joining_date",
      label: "Joining date",
      type: "date",
      required: true,
    },
    {
      name: "offer_expiry_date",
      label: "Offer expiry date",
      type: "date",
      required: true,
    },
  ];

  return (
    <ResourcePage
      title={isRecruiter ? "Manage Job Offers" : "My Job Offers"}
      description={
        isRecruiter
          ? "Issue job offers to selected candidates."
          : "Review and respond to your job offers."
      }
      endpoint={
        isRecruiter
          ? "/recruiter/job-offers/"
          : "/candidate/job-offers/"
      }
      idKey="offer_id"
      titleKey="job_title"
      icon={Gift}
      statusKey="offer_status"
      allowCreate={isRecruiter}
      createFields={createFields}
      fields={[
        { name: "application_id", label: "Application ID" },
        {
          name: "offered_salary",
          label: "Offered salary",
          type: "salary",
        },
        { name: "joining_date", label: "Joining date" },
        { name: "offer_expiry_date", label: "Offer expiry date" },
      ]}
      customActions={
        !isRecruiter
          ? (record, { performAction, busy }) =>
              record.offer_status === "Pending" && (
                <>
                  <button
                    type="button"
                    className={primaryButton}
                    disabled={busy}
                    onClick={() => {
                      if (window.confirm("Accept this job offer?")) {
                        performAction(
                          `/candidate/job-offers/${record.offer_id}/respond/`,
                          "PATCH",
                          { decision: "accept" },
                          "Job offer accepted successfully."
                        );
                      }
                    }}
                  >
                    Accept offer
                  </button>

                  <button
                    type="button"
                    className={secondaryButton}
                    disabled={busy}
                    onClick={() => {
                      if (window.confirm("Decline this job offer?")) {
                        performAction(
                          `/candidate/job-offers/${record.offer_id}/respond/`,
                          "PATCH",
                          { decision: "decline" },
                          "Job offer declined successfully."
                        );
                      }
                    }}
                  >
                    Decline offer
                  </button>
                </>
              )
          : undefined
      }
    />
  );
}


// =====================================================
// NOTIFICATIONS
// =====================================================

export function NotificationsPage() {
  const { isRecruiter } = useAuth();

  const endpoint = isRecruiter
    ? "/recruiter/notifications/"
    : "/candidate/notifications/";

  return (
    <ResourcePage
      title="Notifications"
      description="Stay updated with your recruitment activity."
      endpoint={endpoint}
      idKey="notification_id"
      titleKey="title"
      icon={Bell}
      fields={[
        {
          name: "message",
          label: "Message",
          fullWidth: true,
        },
        {
          name: "notification_type",
          label: "Type",
        },
        {
          name: "created_at",
          label: "Received",
          type: "datetime",
        },
      ]}
      headerActions={({ performAction, busy }) => (
        <button
          type="button"
          className={secondaryButton}
          disabled={busy}
          onClick={() =>
            performAction(
              `${endpoint}read-all/`,
              "PATCH",
              {},
              "All notifications marked as read."
            )
          }
        >
          Mark all as read
        </button>
      )}
      customActions={(record, { performAction, busy }) =>
        !record.is_read ? (
          <button
            type="button"
            className={secondaryButton}
            disabled={busy}
            onClick={() =>
              performAction(
                `${endpoint}${record.notification_id}/read/`,
                "PATCH",
                {},
                "Notification marked as read."
              )
            }
          >
            <CheckCircle2 size={16} />
            Mark as read
          </button>
        ) : (
          <span className="text-sm text-green-700">
            Read
          </span>
        )
      }
    />
  );
}


// =====================================================
// COMPANY PROFILE
// =====================================================

export function CompanyProfilePage() {
  return (
    <ResourcePage
      title="Company Profile"
      description="View your organization information."
      endpoint="/recruiter/company/"
      idKey="company_id"
      titleKey="company_name"
      icon={Building2}
      objectResponse
      fields={[
        { name: "email", label: "Email" },
        { name: "phone", label: "Phone" },
        { name: "website", label: "Website" },
        { name: "industry", label: "Industry" },
        { name: "city", label: "City" },
        { name: "state", label: "State" },
        { name: "country", label: "Country" },
        { name: "employee_count", label: "Employees" },
        { name: "founded_year", label: "Founded year" },
        {
          name: "address",
          label: "Address",
          fullWidth: true,
        },
        {
          name: "description",
          label: "About company",
          fullWidth: true,
        },
      ]}
    />
  );
}