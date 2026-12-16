import { useState } from "react";

import { Link } from "react-router-dom";

import {
  Bookmark,
  Building2,
  ArrowUpRight,
  Trash2,
} from "lucide-react";

import useSavedJobs from "../hooks/useSavedJobs";


function SavedJobCard({
  record,
  busy,
  onUpdate,
  onRemove,
}) {
  const [notes, setNotes] = useState(
    record.notes || ""
  );

  const [reminder, setReminder] = useState(
    record.reminder_date || ""
  );

  return (

    <article className="bg-white border border-[#E8DFF5] rounded-2xl p-6">

      <div className="flex items-start gap-4">

        <div className="bg-[#F4DCE5] text-[#795478] rounded-xl p-4">

          <Building2 size={25} />

        </div>

        <div className="flex-1">

          <h2 className="text-xl font-semibold text-[#493448]">
            {record.job_title || "Saved job"}
          </h2>

          <p className="mt-1 text-[#796A79]">
            {record.company_name || "Company"}
          </p>

          <p className="mt-2 text-xs text-[#796A79]">
            Saved on {record.saved_at?.slice(0, 10)}
          </p>

        </div>

        <button
          type="button"
          aria-label="Remove saved job"
          disabled={busy}
          onClick={() =>
            onRemove(record.saved_job_id)
          }
          className="p-3 text-red-600 hover:bg-red-50 rounded-xl"
        >
          <Trash2 size={19} />
        </button>

      </div>

      <form
        className="mt-6 space-y-4"
        onSubmit={(event) => {
          event.preventDefault();

          onUpdate(
            record.saved_job_id,
            {
              notes,
              reminder_date: reminder,
            }
          );
        }}
      >

        <label className="block text-sm text-[#493448]">

          Personal notes

          <textarea
            value={notes}
            onChange={(event) =>
              setNotes(event.target.value)
            }
            placeholder="Add a note about this opportunity"
            rows={3}
            className="mt-2 w-full rounded-xl border border-[#E8DFF5] bg-[#FFF8FA] p-3 outline-none focus:border-[#795478]"
          />

        </label>

        <label className="block text-sm text-[#493448]">

          Reminder date

          <input
            type="date"
            value={reminder}
            onChange={(event) =>
              setReminder(event.target.value)
            }
            className="mt-2 w-full border border-[#E8DFF5] rounded-xl bg-[#FFF8FA] p-3"
          />

        </label>

        <div className="flex flex-wrap items-center gap-3">

          <button
            type="submit"
            disabled={busy}
            className="bg-[#795478] text-white px-5 py-3 rounded-xl disabled:opacity-50"
          >
            Save changes
          </button>

          <Link
            to={`/jobs/${record.job_id}`}
            className="flex items-center gap-2 border border-[#D5B5D8] text-[#795478] px-5 py-3 rounded-xl"
          >
            View job
            <ArrowUpRight size={18} />
          </Link>

        </div>

      </form>

    </article>
  );
}


export default function SavedJobs() {
  const {
    savedJobs,
    loading,
    busy,
    error,
    removeSavedJob,
    updateSavedJob,
    refresh,
  } = useSavedJobs();

  const [message, setMessage] = useState("");

  const [actionError, setActionError] =
    useState("");

  async function handleUpdate(id, updates) {
    setMessage("");
    setActionError("");

    const result = await updateSavedJob(
      id,
      updates
    );

    if (result.success) {
      setMessage(result.message);
    } else {
      setActionError(result.message);
    }
  }

  async function handleRemove(id) {
    setMessage("");
    setActionError("");

    const result = await removeSavedJob(id);

    if (result.success) {
      setMessage(result.message);
    } else {
      setActionError(result.message);
    }
  }

  return (

    <main className="space-y-7 text-[#493448]">

      <header>

        <h1 className="font-serif text-4xl">
          Saved jobs
        </h1>

        <p className="mt-2 text-[#796A79]">
          Keep track of opportunities that interest you.
        </p>

      </header>

      <section className="bg-[#E8DFF5] rounded-2xl p-6 flex items-center justify-between gap-4">

        <div>

          <p className="text-[#795478]">
            Saved opportunities
          </p>

          <p className="mt-2 text-4xl font-semibold">
            {loading || error
              ? "—"
              : savedJobs.length}
          </p>

        </div>

        <Bookmark
          size={36}
          className="text-[#795478]"
        />

      </section>

      {message && (

        <div
          role="status"
          className="bg-green-50 text-green-700 p-4 rounded-xl"
        >
          {message}
        </div>

      )}

      {(error || actionError) && (

        <div
          role="alert"
          className="bg-red-50 text-red-700 p-4 rounded-xl"
        >

          {error || actionError}

          {error && (
            <button
              type="button"
              onClick={refresh}
              className="ml-3 underline"
            >
              Retry
            </button>
          )}

        </div>

      )}

      {loading && (
        <p className="text-[#796A79]">
          Loading saved jobs...
        </p>
      )}

      {!loading &&
        !error &&
        savedJobs.length === 0 && (

          <div className="bg-white border border-[#E8DFF5] rounded-2xl p-12 text-center">

            <Bookmark
              size={42}
              className="text-[#D5B5D8] mx-auto mb-5"
            />

            <h2 className="text-xl font-semibold">
              No saved jobs yet
            </h2>

            <p className="mt-2 text-[#796A79]">
              Save opportunities to revisit them later.
            </p>

            <Link
              to="/jobs"
              className="inline-block mt-6 bg-[#795478] text-white px-6 py-3 rounded-xl"
            >
              Explore jobs
            </Link>

          </div>

        )}

      <section className="grid xl:grid-cols-2 gap-6">

        {savedJobs.map((record) => (

          <SavedJobCard
            key={record.saved_job_id}
            record={record}
            busy={busy}
            onUpdate={handleUpdate}
            onRemove={handleRemove}
          />

        ))}

      </section>

    </main>

  );
}