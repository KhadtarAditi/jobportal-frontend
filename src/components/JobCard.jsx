
import { Link } from "react-router-dom";

import {
  MapPin,
  Briefcase,
  ArrowUpRight,
  Building2,
} from "lucide-react";

import useJobs from "../hooks/useJobs";
import { formatSalary } from "../utils/formatters";
import SaveJobButton from "./SaveJobButton";

export default function JobCard({ job }) {
  const { getRecordById } = useJobs();

  const company = getRecordById(
    "companies",
    job.company_id
  );

  const category = getRecordById(
    "categories",
    job.category_id
  );

  return (
    <article className="group bg-[#FFFEFB] rounded-3xl border border-[#E5E8E0] p-6 shadow-sm hover:shadow-md hover:-translate-y-1 hover:border-[#A8B9A3] transition-all duration-300 flex flex-col h-full">

      {/* JOB HEADER */}

      <div className="flex items-start gap-4">

        <div className="w-14 h-14 shrink-0 rounded-2xl bg-[#E8EFE5] text-[#526B50] flex items-center justify-center">
          <Building2 size={25} strokeWidth={1.6} />
        </div>

        <div className="flex-1 min-w-0">

          <h3 className="text-lg font-semibold text-[#303D32] tracking-tight break-words">
            {job.job_title}
          </h3>

          <p className="text-sm text-[#7B8279] mt-1">
            {company?.company_name || "Company"}
          </p>

        </div>

        {/* SAVE JOB BUTTON */}

        <SaveJobButton
          jobId={job.job_id}
          iconOnly={true}
        />

      </div>

      {/* JOB LOCATION AND TYPE */}

      <div className="flex flex-wrap gap-2 mt-5">

        <span className="inline-flex items-center gap-1.5 bg-[#F3F2ED] text-[#6B7066] text-xs px-3 py-2 rounded-full">
          <MapPin size={14} strokeWidth={1.7} />
          {job.location}
        </span>

        <span className="inline-flex items-center gap-1.5 bg-[#F3F2ED] text-[#6B7066] text-xs px-3 py-2 rounded-full">
          <Briefcase size={14} strokeWidth={1.7} />
          {job.job_type}
        </span>

      </div>

      {/* SALARY */}

      <div className="mt-5">

        <p className="text-[10px] uppercase tracking-widest text-[#92988E] font-medium">
          Compensation
        </p>

        <p className="text-lg font-semibold text-[#526B50] mt-1">
          {formatSalary(job.salary)}
        </p>

      </div>

      {/* JOB DESCRIPTION */}

      <p className="text-sm leading-relaxed text-[#777E74] mt-4 line-clamp-2">
        {job.job_description}
      </p>

      {/* JOB CATEGORY */}

      <div className="mt-5 mb-5">

        <span className="inline-flex bg-[#F1EAF3] text-[#806C8C] text-xs font-medium px-3 py-1.5 rounded-full">
          {category?.category_name || "General"}
        </span>

      </div>

      {/* VIEW JOB DETAILS */}

      <div className="border-t border-[#E9ECE5] mt-auto pt-4">

        <Link
          to={`/jobs/${job.job_id}`}
          className="flex items-center justify-between text-[#526B50] font-medium text-sm hover:text-[#304B32] transition-colors"
        >
          View Job Details

          <span className="w-9 h-9 rounded-full bg-[#E8EFE5] flex items-center justify-center group-hover:bg-[#D4E3CF] transition-colors">
            <ArrowUpRight size={17} strokeWidth={1.8} />
          </span>

        </Link>

      </div>

    </article>
  );
}
