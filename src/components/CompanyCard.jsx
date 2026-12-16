import { Link } from "react-router-dom";
import {
  Building2,
  MapPin,
  Users,
  ArrowRight,
} from "lucide-react";

import useJobs from "../hooks/useJobs";
import { getInitials } from "../utils/formatters";

export default function CompanyCard({ company }) {
  const { database } = useJobs();

  const jobCount = database.jobs.filter(
    (job) => job.company_id === company.company_id
  ).length;

  return (
    <article className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-lg transition-all">

      <div className="w-16 h-16 bg-blue-100 text-blue-700 rounded-xl flex items-center justify-center text-xl font-bold">
        {getInitials(company.company_name)}
      </div>

      <h3 className="text-xl font-bold text-slate-900 mt-4">
        {company.company_name}
      </h3>

      <div className="space-y-3 mt-4 text-sm text-slate-600">

        <p className="flex items-center gap-2">
          <Building2 size={17} />
          {company.industry}
        </p>

        <p className="flex items-center gap-2">
          <MapPin size={17} />
          {company.address}
        </p>

        <p className="flex items-center gap-2">
          <Users size={17} />
          {company.company_size} employees
        </p>

      </div>

      <p className="text-sm text-slate-500 mt-4 line-clamp-2">
        {company.company_description}
      </p>

      <div className="border-t border-slate-100 mt-5 pt-4 flex items-center justify-between">

        <span className="text-blue-700 text-sm font-semibold">
          {jobCount} listed jobs
        </span>

        <Link
          to={`/companies/${company.company_id}`}
          className="text-blue-700 flex items-center gap-2 text-sm font-semibold"
        >
          View Company
          <ArrowRight size={16} />
        </Link>

      </div>
    </article>
  );
}