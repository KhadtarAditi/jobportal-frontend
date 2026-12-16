
import { Link, useParams } from "react-router-dom";

import {
  ArrowLeft,
  Building2,
  MapPin,
  Briefcase,
  Bookmark,
} from "lucide-react";

import useJobs from "../hooks/useJobs";
import useAuth from "../hooks/useAuth";
import useSavedJobs from "../hooks/useSavedJobs";

import SaveJobButton from "../components/SaveJobButton";
import ApplyJobButton from "../components/ApplyJobButton";

import { formatSalary } from "../utils/formatters";

export default function JobDetails() {
  const { id } = useParams();

  const { getRecordById } = useJobs();

  const {
    isAuthenticated,
    isCandidate,
  } = useAuth();

  const { isSaved } = useSavedJobs();

  const job = getRecordById("jobs", id);

  if (!job) {
    return (
      <main className="max-w-5xl mx-auto px-6 py-20 text-center">

        <Briefcase
          size={55}
          className="mx-auto text-slate-300 mb-5"
        />

        <h1 className="text-3xl font-bold">
          Job not found
        </h1>

        <p className="text-slate-500 mt-3">
          The requested job is unavailable.
        </p>

        <Link
          to="/jobs"
          className="text-blue-700 inline-block mt-5 font-semibold"
        >
          Back to Jobs
        </Link>

      </main>
    );
  }

  const company = getRecordById(
    "companies",
    job.company_id
  );

  const category = getRecordById(
    "categories",
    job.category_id
  );

  const saved = isSaved(job.job_id);

  return (
    <main className="bg-slate-50 min-h-screen py-12">

      <div className="max-w-6xl mx-auto px-6">

        {/* BACK BUTTON */}

        <Link
          to="/jobs"
          className="flex items-center gap-2 text-blue-700 font-semibold mb-8"
        >
          <ArrowLeft size={18} />
          Back to Jobs
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8">

          {/* MAIN JOB INFORMATION */}

          <section className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8">

            <div className="flex items-start gap-4">

              <div className="w-16 h-16 shrink-0 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
                <Building2 size={32} />
              </div>

              <div className="flex-1 min-w-0">

                <h1 className="text-2xl md:text-3xl font-bold text-slate-900 break-words">
                  {job.job_title}
                </h1>

                <p className="text-slate-500 mt-2">
                  {company?.company_name ||
                    "Company unavailable"}
                </p>

              </div>

              <SaveJobButton
                jobId={job.job_id}
                iconOnly={true}
              />

            </div>

            {/* JOB METADATA */}

            <div className="flex flex-wrap gap-5 text-slate-600 mt-6">

              <span className="flex items-center gap-2">
                <MapPin size={18} />
                {job.location}
              </span>

              <span className="flex items-center gap-2">
                <Briefcase size={18} />
                {job.job_type}
              </span>

              <span className="font-semibold text-blue-700">
                {formatSalary(job.salary)}
              </span>

            </div>

            <div className="mt-5">

              <span className="bg-blue-50 text-blue-700 text-sm font-medium px-4 py-2 rounded-full">
                {category?.category_name || "General"}
              </span>

            </div>

            {/* SAVED JOB MESSAGE */}

            {isCandidate && saved && (
              <div
                role="status"
                className="bg-blue-50 border border-blue-200 rounded-xl p-4 mt-6 flex items-center gap-3 text-blue-700"
              >

                <Bookmark
                  size={22}
                  fill="currentColor"
                  className="shrink-0"
                />

                <div>

                  <p className="font-semibold">
                    This job is saved.
                  </p>

                  <Link
                    to="/candidate/saved-jobs"
                    className="text-sm underline"
                  >
                    View all your saved jobs
                  </Link>

                </div>

              </div>
            )}

            <hr className="border-slate-200 my-8" />

            {/* JOB DESCRIPTION */}

            <h2 className="text-xl font-bold">
              Job Description
            </h2>

            <p className="text-slate-600 leading-8 mt-4 whitespace-pre-wrap">
              {job.job_description}
            </p>

            {/* GENERAL REQUIREMENTS */}

            <h2 className="text-xl font-bold mt-8">
              General Requirements
            </h2>

            <ul className="list-disc pl-5 mt-4 space-y-3 text-slate-600">

              <li>
                Relevant educational qualification.
              </li>

              <li>
                Good communication skills.
              </li>

              <li>
                Problem-solving abilities.
              </li>

              <li>
                Ability to work in a team.
              </li>

              <li>
                Willingness to learn new skills.
              </li>

            </ul>

          </section>

          {/* JOB OVERVIEW SIDEBAR */}

          <aside className="bg-white border border-slate-200 rounded-2xl p-6 h-fit">

            <h2 className="text-xl font-bold">
              Job Overview
            </h2>

            <div className="space-y-5 mt-6">

              <div>

                <p className="text-sm text-slate-500">
                  Company
                </p>

                <p className="font-semibold">
                  {company?.company_name ||
                    "Unavailable"}
                </p>

              </div>

              <div>

                <p className="text-sm text-slate-500">
                  Category
                </p>

                <p className="font-semibold">
                  {category?.category_name ||
                    "General"}
                </p>

              </div>

              <div>

                <p className="text-sm text-slate-500">
                  Location
                </p>

                <p className="font-semibold">
                  {job.location}
                </p>

              </div>

              <div>

                <p className="text-sm text-slate-500">
                  Job Type
                </p>

                <p className="font-semibold">
                  {job.job_type}
                </p>

              </div>

              <div>

                <p className="text-sm text-slate-500">
                  Annual Salary
                </p>

                <p className="font-semibold text-blue-700">
                  {formatSalary(job.salary)}
                </p>

              </div>

            </div>

            <hr className="border-slate-200 my-6" />

            {/* JOB ACTIONS */}

            <div className="flex flex-col gap-3">

              <ApplyJobButton
                key={job.job_id}
                job={job}
              />

              <SaveJobButton jobId={job.job_id} />

              {company && (
                <Link
                  to={`/companies/${job.company_id}`}
                  className="block text-center border border-blue-700 text-blue-700 hover:bg-blue-50 font-semibold rounded-xl py-3 transition"
                >
                  View Company
                </Link>
              )}

              {isAuthenticated && isCandidate && (
                <Link
                  to="/candidate/saved-jobs"
                  className="block text-center text-blue-700 font-medium py-2"
                >
                  My Saved Jobs
                </Link>
              )}

            </div>

            {/* DEMONSTRATION NOTICE */}

            <p className="text-xs text-slate-500 mt-5 leading-6">
              Fictional job listing for academic
              demonstration. Saved jobs and applications
              are stored locally in your browser.
              No information is sent to real employers.
            </p>

          </aside>

        </div>

      </div>

    </main>
  );
}
