import { useState } from "react";

import {
  UserRound,
  Mail,
  Phone,
  Building2,
  BriefcaseBusiness,
  Pencil,
  Save,
  X,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import useAuth from "../hooks/useAuth";
import useJobs from "../hooks/useJobs";
import { apiRequest } from "../api/client";

const inputClass =
  "w-full rounded-xl border border-[#E4D6E4] bg-[#FFF8FA] px-4 py-3 text-[#352B39] outline-none focus:border-[#795478] focus:ring-2 focus:ring-[#E8DFF5] disabled:bg-white disabled:text-slate-600";

const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[#795478] px-5 py-3 font-semibold text-white hover:bg-[#654365] disabled:opacity-50 transition";

const secondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-[#D5B5D8] px-5 py-3 font-medium text-[#795478] hover:bg-[#FFF8FA] disabled:opacity-50 transition";

function Field({
  label,
  name,
  value,
  onChange,
  disabled = false,
  required = false,
  type = "text",
  textarea = false,
}) {
  return (
    <label className="block">

      <span className="block text-sm font-medium text-[#352B39] mb-2">
        {label}
        {required && " *"}
      </span>

      {textarea ? (
        <textarea
          name={name}
          value={value ?? ""}
          onChange={onChange}
          disabled={disabled}
          required={required}
          rows={4}
          className={inputClass}
        />
      ) : (
        <input
          type={type}
          name={name}
          value={value ?? ""}
          onChange={onChange}
          disabled={disabled}
          required={required}
          min={type === "number" ? 0 : undefined}
          max={type === "number" ? 60 : undefined}
          step={type === "number" ? 1 : undefined}
          className={inputClass}
        />
      )}

    </label>
  );
}

function buildForm(user, profile, isCandidate) {
  const common = {
    first_name: profile?.first_name || "",
    last_name: profile?.last_name || "",
    phone: isCandidate
      ? user?.phone || ""
      : profile?.phone || user?.phone || "",
    experience_years: profile?.experience_years ?? 0,
  };

  if (isCandidate) {
    return {
      ...common,
      qualification: profile?.qualification || "",
      address: profile?.address || "",
    };
  }

  return {
    ...common,
    designation: profile?.designation || "",
    hiring_specialization:
      profile?.hiring_specialization || "",
    linkedin_profile:
      profile?.linkedin_profile || "",
  };
}

function ProfileForm({
  currentUser,
  profile,
  isCandidate,
  refreshProfile,
}) {
  const { database, refreshDatabase } = useJobs();

  const [form, setForm] = useState(() =>
    buildForm(currentUser, profile, isCandidate)
  );

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const company = (database.companies || []).find(
    (item) =>
      String(item.company_id) ===
      String(profile?.company_id)
  );

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setSuccess("");
    setError("");
  }

  function handleEdit() {
    setForm(buildForm(
      currentUser,
      profile,
      isCandidate
    ));

    setEditing(true);
    setSuccess("");
    setError("");
  }

  function handleCancel() {
    setForm(buildForm(
      currentUser,
      profile,
      isCandidate
    ));

    setEditing(false);
    setSuccess("");
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!editing || saving) {
      return;
    }

    setError("");
    setSuccess("");

    const firstName = form.first_name.trim();
    const lastName = form.last_name.trim();

    const experience = Number(
      form.experience_years
    );

    if (!firstName || !lastName) {
      setError(
        "First name and last name are required."
      );
      return;
    }

    if (
      !Number.isInteger(experience) ||
      experience < 0 ||
      experience > 60
    ) {
      setError(
        "Enter valid experience between 0 and 60 years."
      );
      return;
    }

    if (
      form.phone.trim() &&
      !/^\+?[0-9]{10,15}$/.test(form.phone.trim())
    ) {
      setError(
        "Enter a valid phone number."
      );
      return;
    }

    const normalized = {
      ...form,
      first_name: firstName,
      last_name: lastName,
      phone: form.phone.trim(),
      experience_years: experience,
    };

    if (isCandidate) {
      normalized.qualification =
        form.qualification.trim();

      normalized.address =
        form.address.trim();
    } else {
      normalized.designation =
        form.designation.trim();

      normalized.hiring_specialization =
        form.hiring_specialization.trim();

      normalized.linkedin_profile =
        form.linkedin_profile.trim();
    }

    const original = buildForm(
      currentUser,
      profile,
      isCandidate
    );

    const payload = Object.fromEntries(
      Object.entries(normalized).filter(
        ([key, value]) =>
          String(value ?? "") !==
          String(original[key] ?? "")
      )
    );

    if (Object.keys(payload).length === 0) {
      setEditing(false);
      setSuccess("No changes to save.");
      return;
    }

    setSaving(true);

    try {
      const endpoint = isCandidate
        ? "/auth/profile/"
        : "/recruiter/profile/";

      await apiRequest(endpoint, {
        method: "PATCH",
        body: payload,
      });
    } catch (requestError) {
      setError(
        requestError.message ||
        "Unable to update profile."
      );

      setSaving(false);
      return;
    }

    setForm(normalized);
    setEditing(false);

    setSuccess(
      "Profile updated successfully."
    );

    try {
      await refreshProfile();

      refreshDatabase?.();
    } catch (refreshError) {
      setError(
        "Your changes were saved, but the refreshed profile could not be loaded. " +
        (refreshError.message || "")
      );
    } finally {
      setSaving(false);
    }
  }

  const disabled = !editing || saving;

  return (
    <div className="max-w-5xl mx-auto space-y-7">

      {/* PAGE HEADER */}

      <section className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-3xl font-bold text-[#352B39]">
            My Profile
          </h1>

          <p className="mt-2 text-[#795478]">
            Manage your personal and professional information.
          </p>
        </div>

        {!editing && (
          <button
            type="button"
            onClick={handleEdit}
            className={primaryButton}
            disabled={saving}
          >
            <Pencil size={18} />
            Edit profile
          </button>
        )}

      </section>

      {/* PROFILE SUMMARY */}

      <section className="rounded-3xl bg-[#E8DFF5] p-6 md:p-8">

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">

          <div className="w-24 h-24 rounded-full bg-[#795478] text-white flex items-center justify-center shrink-0">
            <UserRound size={43} />
          </div>

          <div className="flex-1">

            <h2 className="text-2xl font-semibold text-[#352B39]">
              {form.first_name} {form.last_name}
            </h2>

            <p className="text-sm text-[#795478] mt-1 capitalize">
              {currentUser.role}
            </p>

            <div className="flex flex-wrap gap-4 mt-4 text-sm text-[#795478]">

              <span className="inline-flex items-center gap-2 break-all">
                <Mail size={16} />
                {currentUser.email}
              </span>

              {form.phone && (
                <span className="inline-flex items-center gap-2">
                  <Phone size={16} />
                  {form.phone}
                </span>
              )}

              {!isCandidate && company && (
                <span className="inline-flex items-center gap-2">
                  <Building2 size={16} />
                  {company.company_name}
                </span>
              )}

            </div>

          </div>

          <span className="rounded-full bg-white px-4 py-2 text-sm font-medium text-[#795478] capitalize">
            {currentUser.status}
          </span>

        </div>

      </section>

      {/* RESULT MESSAGES */}

      {success && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-green-700"
        >
          <CheckCircle2 size={21} />
          {success}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700"
        >
          <AlertCircle size={21} />
          {error}
        </div>
      )}

      {/* PROFILE FORM */}

      <form
        onSubmit={handleSubmit}
        className="space-y-6"
      >

        {/* PERSONAL DETAILS */}

        <section className="rounded-2xl border border-[#E4D6E4] bg-white p-6 md:p-8">

          <div className="flex items-center gap-3 mb-7">

            <div className="rounded-xl bg-[#F4DCE5] p-3 text-[#795478]">
              <UserRound size={22} />
            </div>

            <h2 className="text-xl font-semibold text-[#352B39]">
              Personal information
            </h2>

          </div>

          <div className="grid gap-5 md:grid-cols-2">

            <Field
              label="First name"
              name="first_name"
              value={form.first_name}
              onChange={handleChange}
              disabled={disabled}
              required
            />

            <Field
              label="Last name"
              name="last_name"
              value={form.last_name}
              onChange={handleChange}
              disabled={disabled}
              required
            />

            <Field
              label="Username"
              name="username"
              value={currentUser.username}
              disabled
            />

            <Field
              label="Email address"
              name="email"
              value={currentUser.email}
              type="email"
              disabled
            />

            <Field
              label="Phone number"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              disabled={disabled}
              type="tel"
            />

            {isCandidate && (
              <>
                <Field
                  label="Date of birth"
                  name="date_of_birth"
                  value={
                    profile?.date_of_birth?.slice(0, 10) || ""
                  }
                  type="date"
                  disabled
                />

                <Field
                  label="Gender"
                  name="gender"
                  value={profile?.gender || ""}
                  disabled
                />

              </>
            )}

          </div>

          {isCandidate && (
            <div className="mt-5">
              <Field
                label="Address"
                name="address"
                value={form.address}
                onChange={handleChange}
                disabled={disabled}
                textarea
              />
            </div>
          )}

        </section>

        {/* PROFESSIONAL DETAILS */}

        <section className="rounded-2xl border border-[#E4D6E4] bg-white p-6 md:p-8">

          <div className="flex items-center gap-3 mb-7">

            <div className="rounded-xl bg-[#E8DFF5] p-3 text-[#795478]">
              <BriefcaseBusiness size={22} />
            </div>

            <h2 className="text-xl font-semibold text-[#352B39]">
              Professional information
            </h2>

          </div>

          <div className="grid gap-5 md:grid-cols-2">

            {isCandidate ? (
              <Field
                label="Educational qualification"
                name="qualification"
                value={form.qualification}
                onChange={handleChange}
                disabled={disabled}
              />
            ) : (
              <Field
                label="Designation"
                name="designation"
                value={form.designation}
                onChange={handleChange}
                disabled={disabled}
              />
            )}

            <Field
              label="Experience (years)"
              name="experience_years"
              value={form.experience_years}
              onChange={handleChange}
              disabled={disabled}
              type="number"
              required
            />

            {!isCandidate && (
              <>
                <Field
                  label="Hiring specialization"
                  name="hiring_specialization"
                  value={form.hiring_specialization}
                  onChange={handleChange}
                  disabled={disabled}
                />

                <Field
                  label="LinkedIn profile"
                  name="linkedin_profile"
                  value={form.linkedin_profile}
                  onChange={handleChange}
                  disabled={disabled}
                  type="url"
                />

                <Field
                  label="Company"
                  name="company_name"
                  value={
                    company?.company_name ||
                    "Company not specified"
                  }
                  disabled
                />
              </>
            )}

          </div>

        </section>

        {/* FORM ACTIONS */}

        {editing && (
          <div className="flex flex-wrap justify-end gap-3">

            <button
              type="button"
              onClick={handleCancel}
              disabled={saving}
              className={secondaryButton}
            >
              <X size={18} />
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className={primaryButton}
            >
              <Save size={18} />

              {saving
                ? "Saving changes..."
                : "Save changes"}

            </button>

          </div>
        )}

      </form>

    </div>
  );
}

export default function Profile() {
  const {
    currentUser,
    candidate,
    recruiter,
    isCandidate,
    refreshProfile,
  } = useAuth();

  const profile = isCandidate
    ? candidate
    : recruiter;

  if (!currentUser || !profile) {
    return (
      <div className="rounded-2xl bg-white border border-[#E4D6E4] p-10 text-center">

        <UserRound
          size={40}
          className="mx-auto mb-4 text-[#D5B5D8]"
        />

        <h2 className="text-xl font-semibold text-[#352B39]">
          Profile unavailable
        </h2>

        <p className="text-sm text-[#795478] mt-2">
          Please sign in again.
        </p>

      </div>
    );
  }

  return (
    <ProfileForm
      key={currentUser.user_id}
      currentUser={currentUser}
      profile={profile}
      isCandidate={isCandidate}
      refreshProfile={refreshProfile}
    />
  );
}