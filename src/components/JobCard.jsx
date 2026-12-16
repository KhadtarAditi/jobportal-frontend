import { Link } from "react-router-dom";

import {
  MapPin,
  Briefcase,
  ArrowUpRight,
} from "lucide-react";

import useJobs from "../hooks/useJobs";

import {
  formatSalary,
  cleanDisplayName,
} from "../utils/formatters";

import SaveJobButton from "./SaveJobButton";
import CompanyLogo from "./CompanyLogo";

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

  const companyName = cleanDisplayName(
    company?.company_name ||
      job.company_name ||
      "Company"
  );

  return (
    <article className="group bg-white/90 rounded-3xl border border-[#EADCE8] p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 hover:border-[#D5B5D8] transition-all duration-300 flex flex-col h-full">

      {/* JOB HEADER */}

      <div className="flex items-start gap-4">

        <CompanyLogo
          company={company}
          name={companyName}
          size={56}
        />

        <div className="flex-1 min-w-0">

          <h3 className="font-serif text-xl font-medium text-[#382C3B] tracking-tight break-words">
            {cleanDisplayName(job.job_title)}
          </h3>

          <p className="text-sm text-[#6B5D70] mt-1">
            {companyName}
          </p>

        </div>

        <SaveJobButton
          jobId={job.job_id}
          iconOnly={true}
        />

      </div>

      {/* LOCATION AND JOB TYPE */}

      <div className="flex flex-wrap gap-2 mt-5">

        <span className="inline-flex items-center gap-1.5 bg-[#FFF8FA] text-[#795478] border border-[#EADCE8] text-xs px-3 py-2 rounded-full">
          <MapPin size={14} strokeWidth={1.7} />
          {job.location}
        </span>

        <span className="inline-flex items-center gap-1.5 bg-[#E8DFF5] text-[#795478] text-xs px-3 py-2 rounded-full">
          <Briefcase size={14} strokeWidth={1.7} />
          {job.job_type}
        </span>

      </div>

      {/* COMPENSATION */}

      <div className="mt-5">

        <p className="text-[11px] uppercase tracking-widest text-[#75647B]">
          Compensation
        </p>

        <p className="font-serif text-2xl font-medium text-[#795478] mt-1">
          {formatSalary(job.salary)}
        </p>

      </div>

      {/* DESCRIPTION */}

      <p className="text-sm leading-relaxed text-[#6B5D70] mt-4 line-clamp-2">
        {job.job_description}
      </p>

      {/* CATEGORY */}

      <div className="mt-5 mb-5">

        <span className="inline-flex bg-[#E8DFF5] text-[#674566] text-xs font-medium px-3 py-1.5 rounded-full">
          {category?.category_name || "General"}
        </span>

      </div>

      {/* JOB DETAILS */}

      <div className="border-t border-[#EADCE8] mt-auto pt-4">

        <Link
          to={`/jobs/${job.job_id}`}
          className="flex items-center justify-between text-[#795478] font-medium text-sm hover:text-[#382C3B] transition-colors"
        >
          View Job Details

          <span className="w-9 h-9 rounded-full bg-[#F4DCE5] flex items-center justify-center group-hover:bg-[#D5B5D8] transition-colors">
            <ArrowUpRight
              size={17}
              strokeWidth={1.8}
            />
          </span>

        </Link>

      </div>

    </article>
  );
}