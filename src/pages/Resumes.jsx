import { useEffect, useRef, useState } from "react";

import {
  FileText,
  Award,
  Plus,
  Pencil,
  Trash2,
  X,
  UploadCloud,
  FolderOpen,
  Download,
  CheckCircle2,
  LoaderCircle,
} from "lucide-react";

import { apiRequest } from "../api/client";

const MAX_SIZE = 5 * 1024 * 1024;

const emptyResume = {
  resume_title: "",
  summary: "",
  education: "",
  experience: "",
  is_default: false,
};

const emptySkill = {
  skill_name: "",
  proficiency_level: "Intermediate",
  years_experience: "",
  certification: "",
  last_used: "",
};

const inputClass =
  "w-full rounded-xl border border-[#E8DFF5] bg-[#FFF8FA] px-4 py-3 outline-none focus:border-[#795478]";

function useCollection(path) {
  const [version, setVersion] = useState(0);

  const [result, setResult] = useState({
    version: -1,
    data: [],
    error: "",
  });

  useEffect(() => {
    const controller = new AbortController();

    apiRequest(path, {
      signal: controller.signal,
    })
      .then((data) => {
        if (controller.signal.aborted) return;

        setResult({
          version,
          data: Array.isArray(data)
            ? data
            : Array.isArray(data?.results)
              ? data.results
              : [],
          error: "",
        });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;

        setResult({
          version,
          data: [],
          error: error.message,
        });
      });

    return () => controller.abort();
  }, [path, version]);

  return {
    data: result.data,
    error: result.error,
    loading: result.version !== version,
    refresh: () => setVersion((value) => value + 1),
  };
}

export default function Resumes() {
  const resumeResource = useCollection(
    "/candidate/resumes/"
  );

  const skillResource = useCollection(
    "/candidate/skills/"
  );

  const resumes = resumeResource.data;
  const skills = skillResource.data;

  const [tab, setTab] = useState("resumes");
  const [form, setForm] = useState(emptyResume);

  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);

  const fileInput = useRef(null);

  const isResume = tab === "resumes";

  const resource = isResume
    ? resumeResource
    : skillResource;

  const records = resource.data;

  function changeTab(value) {
    setTab(value);
    setShowForm(false);
    setEditingId(null);
    setFile(null);
    setDragging(false);
    setError("");
    setMessage("");
  }

  function openForm(record = null) {
    setMessage("");
    setError("");
    setFile(null);
    setDragging(false);

    if (record) {
      setEditingId(
        isResume
          ? record.resume_id
          : record.skill_id
      );

      setForm(
        isResume
          ? {
              resume_title:
                record.resume_title || "",
              summary: record.summary || "",
              education: record.education || "",
              experience: record.experience || "",
              is_default: Boolean(record.is_default),
            }
          : {
              skill_name: record.skill_name || "",
              proficiency_level:
                record.proficiency_level ||
                "Intermediate",
              years_experience:
                record.years_experience ?? "",
              certification:
                record.certification || "",
              last_used: record.last_used || "",
            }
      );
    } else {
      setEditingId(null);

      setForm(
        isResume ? { ...emptyResume } : { ...emptySkill }
      );
    }

    setShowForm(true);
  }

  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function selectFile(selected) {
    if (!selected) return;

    setError("");

    if (!selected.name.toLowerCase().endsWith(".pdf")) {
      setFile(null);
      setError("Please select a PDF file.");
      return;
    }

    if (selected.size > MAX_SIZE) {
      setFile(null);
      setError("Resume file must not exceed 5 MB.");
      return;
    }

    if (selected.size === 0) {
      setFile(null);
      setError("The selected PDF is empty.");
      return;
    }

    setFile(selected);

    setForm((previous) => ({
      ...previous,
      resume_title:
        previous.resume_title ||
        selected.name.replace(/\.pdf$/i, "").slice(0, 100),
    }));
  }

  function handleDrop(event) {
    event.preventDefault();
    setDragging(false);

    if (busy) return;

    selectFile(event.dataTransfer.files?.[0]);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setMessage("");
    setError("");

    if (isResume && editingId === null && !file) {
      setError("Please upload a PDF resume.");
      return;
    }

    setBusy(true);

    try {
      let body;

      if (isResume && file) {
        body = new FormData();

        Object.entries(form).forEach(([key, value]) => {
          body.append(key, String(value));
        });

        body.append("file", file);
      } else if (isResume) {
        body = { ...form };
      } else {
        body = {
          ...form,
          years_experience:
            Number(form.years_experience || 0),
          last_used: form.last_used || null,
        };
      }

      const path =
        `/candidate/${isResume ? "resumes" : "skills"}/` +
        (editingId !== null ? `${editingId}/` : "");

      await apiRequest(path, {
        method: editingId !== null ? "PATCH" : "POST",
        body,
      });

      setMessage(
        isResume
          ? file
            ? "Resume uploaded successfully."
            : "Resume updated successfully."
          : "Skill saved successfully."
      );

      setShowForm(false);
      setEditingId(null);
      setFile(null);

      resource.refresh();

    } catch (error) {
      setError(error.message);

    } finally {
      setBusy(false);
    }
  }

  async function downloadResume(record) {
    setBusy(true);
    setError("");
    setMessage("");

    try {
      const blob = await apiRequest(
        `/candidate/resumes/${record.resume_id}/download/`,
        {
          responseType: "blob",
        }
      );

      if (blob.type !== "application/pdf") {
        throw new Error("The downloaded file is not a PDF.");
      }

      const objectUrl = URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = objectUrl;
      link.download = `resume-${record.resume_id}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => {
        URL.revokeObjectURL(objectUrl);
      }, 10000);

    } catch (error) {
      setError(error.message);

    } finally {
      setBusy(false);
    }
  }

  async function deleteRecord(record) {
    const id = isResume
      ? record.resume_id
      : record.skill_id;

    if (
      !window.confirm(
        `Delete this ${isResume ? "resume" : "skill"}?`
      )
    ) {
      return;
    }

    setBusy(true);
    setError("");
    setMessage("");

    try {
      await apiRequest(
        `/candidate/${isResume ? "resumes" : "skills"}/${id}/`,
        {
          method: "DELETE",
        }
      );

      setMessage("Deleted successfully.");
      setShowForm(false);
      setEditingId(null);
      setFile(null);

      resource.refresh();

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
          Resumes & Skills
        </h1>

        <p className="mt-2 text-[#796A79]">
          Manage your professional experience and documents.
        </p>

      </section>

      {/* STATISTICS */}

      <section className="grid sm:grid-cols-2 gap-5">

        {[
          {
            label: "Resumes",
            value: resumes.length,
            loading: resumeResource.loading,
            error: resumeResource.error,
            Icon: FileText,
          },
          {
            label: "Professional skills",
            value: skills.length,
            loading: skillResource.loading,
            error: skillResource.error,
            Icon: Award,
          },
        ].map(({ label, value, loading, error, Icon }) => (

          <article
            key={label}
            className="pastel-card bg-white/75 backdrop-blur-xl rounded-2xl p-6 flex items-center gap-5"
          >
            <div className="bg-[#F4DCE5] text-[#795478] p-4 rounded-2xl">
              <Icon size={26} />
            </div>

            <div>
              <p className="text-sm text-[#796A79]">
                {label}
              </p>

              <p className="text-3xl font-semibold">
                {loading || error ? "—" : value}
              </p>
            </div>
          </article>

        ))}

      </section>

      {/* TABS */}

      <div className="flex gap-3 border-b border-[#E8DFF5]">

        {[
          ["resumes", "My resumes"],
          ["skills", "My skills"],
        ].map(([value, label]) => (

          <button
            key={value}
            type="button"
            disabled={busy}
            onClick={() => changeTab(value)}
            className={`px-5 py-3 transition ${
              tab === value
                ? "border-b-2 border-[#795478] text-[#795478] font-semibold"
                : "text-[#796A79]"
            }`}
          >
            {label}
          </button>

        ))}

      </div>

      {/* FEEDBACK */}

      {message && (
        <div
          role="status"
          className="flex items-center gap-3 bg-green-50/90 text-green-700 rounded-xl p-4 backdrop-blur-lg motion-safe:animate-[jp-fade-up_400ms_ease]"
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

      {/* ADD BUTTON */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <h2 className="text-xl font-semibold">
          {isResume ? "Your resumes" : "Your skills"}
        </h2>

        <button
          type="button"
          disabled={busy}
          onClick={() => openForm()}
          className="bg-[#795478] hover:bg-[#674566] text-white px-5 py-3 rounded-xl flex items-center gap-2 disabled:opacity-50"
        >
          <Plus size={18} />

          {isResume ? "Upload resume" : "Add skill"}
        </button>

      </div>

      {/* FORM */}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white/90 backdrop-blur-xl rounded-3xl border border-[#E8DFF5] p-5 md:p-7 space-y-6 motion-safe:animate-[jp-fade-up_400ms_ease]"
        >

          <div className="flex justify-between items-center">

            <h3 className="text-xl font-semibold">
              {editingId !== null
                ? `Edit ${isResume ? "resume" : "skill"}`
                : isResume
                  ? "Upload a new resume"
                  : "Add professional skill"}
            </h3>

            <button
              type="button"
              disabled={busy}
              aria-label="Close form"
              onClick={() => setShowForm(false)}
            >
              <X size={20} />
            </button>

          </div>

          {isResume ? (
            <>

              {/* DRAG AND DROP UPLOAD */}

              <div
                onDragOver={(event) => {
                  event.preventDefault();

                  if (!busy) setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-3xl p-8 text-center transition-all duration-300 ${
                  dragging
                    ? "border-[#795478] bg-[#E8DFF5]"
                    : "border-[#D5B5D8] bg-[#FFF8FA]/80 hover:bg-[#F4DCE5]/40"
                }`}
              >

                <div className="mx-auto w-16 h-16 grid place-items-center rounded-2xl bg-[#E8DFF5] text-[#795478]">

                  <UploadCloud size={32} />

                </div>

                <h3 className="mt-4 font-semibold text-lg">
                  Drag and drop your resume
                </h3>

                <p className="text-sm text-[#796A79] mt-2">
                  PDF document · Maximum 5 MB
                </p>

                <input
                  ref={fileInput}
                  type="file"
                  accept=".pdf,application/pdf"
                  disabled={busy}
                  aria-label="Select PDF resume"
                  className="hidden"
                  onChange={(event) => {
                    selectFile(event.target.files?.[0]);
                    event.target.value = "";
                  }}
                />

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => fileInput.current?.click()}
                  className="inline-flex items-center gap-2 bg-[#795478] hover:bg-[#674566] text-white px-6 py-3 rounded-xl mt-5 disabled:opacity-50"
                >
                  <FolderOpen size={18} />
                  Browse files
                </button>

                {editingId !== null && (
                  <p className="text-xs text-[#796A79] mt-4">
                    Leave empty to keep the existing document.
                    Submitted resumes cannot have their PDFs replaced.
                  </p>
                )}

              </div>

              {/* SELECTED FILE */}

              {file && (

                <div className="flex items-center gap-4 bg-[#E8DFF5]/60 rounded-2xl p-4">

                  <div className="p-3 bg-white rounded-xl text-[#795478]">
                    <FileText size={24} />
                  </div>

                  <div className="flex-1 min-w-0">

                    <p className="font-semibold truncate">
                      {file.name}
                    </p>

                    <p className="text-sm text-[#796A79]">
                      {(file.size / 1024).toFixed(1)} KB
                      {" · Ready to upload"}
                    </p>

                  </div>

                  <button
                    type="button"
                    disabled={busy}
                    aria-label="Remove selected file"
                    onClick={() => setFile(null)}
                    className="p-2 text-[#795478]"
                  >
                    <X size={20} />
                  </button>

                </div>

              )}

              <label className="block">

                Resume title

                <input
                  name="resume_title"
                  value={form.resume_title}
                  onChange={handleChange}
                  required
                  maxLength={100}
                  className={`${inputClass} mt-2`}
                />

              </label>

              {[
                ["summary", "Professional summary"],
                ["education", "Education"],
                ["experience", "Experience"],
              ].map(([name, label]) => (

                <label key={name} className="block">

                  {label}

                  <textarea
                    name={name}
                    value={form[name]}
                    onChange={handleChange}
                    rows={3}
                    className={`${inputClass} mt-2`}
                  />

                </label>

              ))}

              <label className="flex items-center gap-3">

                <input
                  type="checkbox"
                  name="is_default"
                  checked={form.is_default}
                  onChange={handleChange}
                  className="accent-[#795478]"
                />

                Set as default resume

              </label>

            </>
          ) : (

            <>

              <label className="block">

                Skill name

                <input
                  name="skill_name"
                  value={form.skill_name}
                  required
                  maxLength={100}
                  onChange={handleChange}
                  className={`${inputClass} mt-2`}
                />

              </label>

              <label className="block">

                Proficiency level

                <select
                  name="proficiency_level"
                  value={form.proficiency_level}
                  onChange={handleChange}
                  className={`${inputClass} mt-2`}
                >
                  <option>Beginner</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                  <option>Expert</option>
                </select>

              </label>

              <label className="block">

                Years of experience

                <input
                  type="number"
                  name="years_experience"
                  min={0}
                  max={70}
                  value={form.years_experience}
                  onChange={handleChange}
                  className={`${inputClass} mt-2`}
                />

              </label>

              <label className="block">

                Certification

                <input
                  name="certification"
                  value={form.certification}
                  onChange={handleChange}
                  className={`${inputClass} mt-2`}
                />

              </label>

              <label className="block">

                Last used

                <input
                  type="date"
                  name="last_used"
                  value={form.last_used}
                  onChange={handleChange}
                  className={`${inputClass} mt-2`}
                />

              </label>

            </>

          )}

          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-2 bg-[#795478] hover:bg-[#674566] text-white px-6 py-3 rounded-xl disabled:opacity-50"
          >

            {busy && (
              <LoaderCircle
                size={19}
                className="motion-safe:animate-spin"
              />
            )}

            {busy
              ? file ? "Uploading..." : "Saving..."
              : isResume && file
                ? "Upload resume"
                : "Save changes"}

          </button>

        </form>
      )}

      {/* SKELETON LOADING */}

      {resource.loading && (

        <div role="status" aria-label="Loading records">

          {[1, 2].map((item) => (

            <div
              key={item}
              className="bg-white/75 rounded-2xl border border-[#E8DFF5] p-6 mb-4 motion-safe:animate-pulse"
            >

              <div className="h-5 w-1/2 bg-[#E8DFF5] rounded mb-4" />

              <div className="h-3 w-1/3 bg-[#F4DCE5] rounded" />

            </div>

          ))}

        </div>

      )}

      {/* EMPTY STATE */}

      {!resource.loading &&
        !resource.error &&
        records.length === 0 && (

          <div className="bg-white/75 backdrop-blur-xl rounded-3xl border border-[#E8DFF5] p-10 text-center">

            <p className="text-[#796A79]">
              {isResume
                ? "No resumes uploaded yet."
                : "No skills added yet."}
            </p>

          </div>

        )}

      {/* RESUME AND SKILL RECORDS */}

      {!resource.loading && records.map((record) => (

        <article
          key={
            isResume
              ? record.resume_id
              : record.skill_id
          }
          className="pastel-card bg-white/80 backdrop-blur-xl border border-[#E8DFF5] rounded-2xl p-6"
        >

          <div className="flex flex-wrap justify-between gap-4">

            <div className="flex items-center gap-3">

              <div className="bg-[#F4DCE5] p-3 rounded-xl text-[#795478]">

                {isResume
                  ? <FileText size={24} />
                  : <Award size={24} />}

              </div>

              <div>

                <h3 className="font-semibold text-lg">

                  {isResume
                    ? record.resume_title
                    : record.skill_name}

                </h3>

                <p className="text-sm text-[#796A79] mt-1">

                  {isResume
                    ? record.uploaded_at?.slice(0, 10)
                    : record.proficiency_level}

                </p>

                {isResume && (

                  <div className="flex flex-wrap gap-2 mt-2">

                    <span
                      className={`text-xs px-3 py-1 rounded-full ${
                        record.has_file
                          ? "bg-green-50 text-green-700"
                          : "bg-[#FFF8FA] text-[#796A79]"
                      }`}
                    >
                      {record.has_file
                        ? "PDF uploaded"
                        : "No PDF attached"}
                    </span>

                    {Boolean(record.is_default) && (

                      <span className="bg-[#E8DFF5] text-[#795478] text-xs px-3 py-1 rounded-full">
                        Default resume
                      </span>

                    )}

                  </div>

                )}

              </div>

            </div>

            <div className="flex items-start gap-2">

              {isResume && record.has_file && (

                <button
                  type="button"
                  disabled={busy}
                  aria-label="Download resume"
                  title="Download resume"
                  onClick={() => downloadResume(record)}
                  className="p-3 rounded-xl bg-[#E8DFF5]/60 text-[#795478] hover:bg-[#E8DFF5]"
                >
                  <Download size={18} />
                </button>

              )}

              <button
                type="button"
                disabled={busy}
                aria-label="Edit"
                title="Edit"
                onClick={() => openForm(record)}
                className="p-3 rounded-xl text-[#795478] hover:bg-[#F4DCE5]"
              >
                <Pencil size={18} />
              </button>

              <button
                type="button"
                disabled={busy}
                aria-label="Delete"
                title="Delete"
                onClick={() => deleteRecord(record)}
                className="p-3 rounded-xl text-red-600 hover:bg-red-50"
              >
                <Trash2 size={18} />
              </button>

            </div>

          </div>

          <p className="mt-4 text-[#796A79] whitespace-pre-wrap break-words">

            {isResume
              ? record.summary
              : `${record.years_experience ?? 0} years of experience`}

          </p>

        </article>

      ))}

    </main>
  );
}