import { Link } from "react-router-dom";

import {
  BriefcaseBusiness,
  MapPin,
  Users,
  ArrowUpRight,
} from "lucide-react";

import useJobs from "../hooks/useJobs";

import {
  cleanDisplayName,
} from "../utils/formatters";

import CompanyLogo from "./CompanyLogo";

export default function CompanyCard({ company }) {
  const { database } = useJobs();

  const companyName = cleanDisplayName(
    company.company_name
  );

  const jobCount = (database.jobs || []).filter(
    (job) =>
      Number(job.company_id) ===
      Number(company.company_id)
  ).length;

  const location =
    [company.city, company.state]
      .filter(Boolean)
      .join(", ") ||
    company.address ||
    "Location not specified";

  const employeeCount =
    company.company_size ||
    company.employee_count;

  return (
    <article className="group bg-white/90 border border-[#EADCE8] rounded-3xl p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 hover:border-[#D5B5D8] transition-all duration-300 flex flex-col h-full">

      {/* COMPANY LOGO */}

      <div className="flex items-start justify-between">

        <CompanyLogo
          company={company}
          size={68}
        />

        <span className="rounded-full bg-[#FFF8FA] text-[#795478] border border-[#EADCE8] p-2.5">
          <ArrowUpRight size={18} />
        </span>

      </div>

      {/* COMPANY NAME */}

      <h3 className="font-serif text-2xl font-medium text-[#382C3B] mt-5 tracking-tight">
        {companyName}
      </h3>

      {/* COMPANY INFORMATION */}

      <div className="space-y-3 mt-5 text-sm text-[#6B5D70]">

        <p className="flex items-center gap-2">
          <BriefcaseBusiness
            size={17}
            className="text-[#795478] shrink-0"
          />
          {company.industry || "Organization"}
        </p>

        <p className="flex items-center gap-2">
          <MapPin
            size={17}
            className="text-[#795478] shrink-0"
          />
          {location}
        </p>

        {employeeCount && (
          <p className="flex items-center gap-2">
            <Users
              size={17}
              className="text-[#795478] shrink-0"
            />
            {employeeCount} employees
          </p>
        )}

      </div>

      {/* DESCRIPTION */}

      <p className="text-sm text-[#6B5D70] mt-4 mb-5 leading-relaxed line-clamp-2">
        {company.company_description ||
          company.description ||
          "Explore career opportunities and learn more about this organization."}
      </p>

      {/* FOOTER */}

      <div className="border-t border-[#EADCE8] mt-auto pt-4 flex flex-wrap items-center justify-between gap-3">

        <span className="rounded-full bg-[#E8DFF5] px-3 py-1.5 text-[#795478] text-xs font-medium">
          {jobCount} listed {jobCount === 1 ? "job" : "jobs"}
        </span>

        <Link
          to={`/companies/${company.company_id}`}
          className="text-[#795478] flex items-center gap-2 text-sm font-medium hover:text-[#382C3B]"
        >
          View Company
          <ArrowUpRight size={16} />
        </Link>

      </div>

    </article>
  );
}