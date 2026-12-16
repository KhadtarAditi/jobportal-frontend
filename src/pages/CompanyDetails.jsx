import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  MapPin,
  Users,
  Mail,
} from "lucide-react";

import useJobs from "../hooks/useJobs";
import JobCard from "../components/JobCard";
import { getInitials } from "../utils/formatters";

export default function CompanyDetails() {
  const { id } = useParams();

  const { database, getRecordById } = useJobs();

  const company = getRecordById("companies", id);

  if (!company) {
    return (
      <main className="min-h-[60vh] text-center py-20">

        <h1 className="text-3xl font-bold">
          Company not found
        </h1>

        <Link
          to="/companies"
          className="text-blue-700 inline-block mt-5"
        >
          Back to Companies
        </Link>

      </main>
    );
  }

  const companyJobs = database.jobs.filter(
    (job) => job.company_id === company.company_id
  );

  return (
    <main className="bg-slate-50 min-h-screen py-12">

      <div className="max-w-7xl mx-auto px-6">

        <Link
          to="/companies"
          className="flex items-center gap-2 text-blue-700 font-semibold mb-8"
        >
          <ArrowLeft size={18} />
          Back to Companies
        </Link>

        <section className="bg-white border border-slate-200 rounded-2xl p-8">

          <div className="flex flex-wrap items-center gap-5">

            <div className="w-20 h-20 bg-blue-100 text-blue-700 rounded-2xl flex items-center justify-center text-3xl font-bold">
              {getInitials(company.company_name)}
            </div>

            <div>

              <h1 className="text-3xl font-bold text-slate-900">
                {company.company_name}
              </h1>

              <p className="text-slate-500 mt-2">
                {company.industry}
              </p>

            </div>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mt-8 text-slate-600">

            <p className="flex items-center gap-2">
              <Building2 size={18} />
              {company.industry}
            </p>

            <p className="flex items-center gap-2">
              <MapPin size={18} />
              {company.address}
            </p>

            <p className="flex items-center gap-2">
              <Users size={18} />
              {company.company_size} employees
            </p>

            <p className="flex items-center gap-2 break-all">
              <Mail size={18} />
              {company.email}
            </p>

          </div>

          <hr className="border-slate-200 my-8" />

          <h2 className="text-xl font-bold">
            About the Company
          </h2>

          <p className="text-slate-600 leading-8 mt-4">
            {company.company_description}
          </p>

        </section>

        <section className="mt-10">

          <h2 className="text-2xl font-bold text-slate-900">
            Career Opportunities
          </h2>

          <p className="text-slate-500 mt-2 mb-6">
            {companyJobs.length} jobs listed by this company
          </p>

          {companyJobs.length > 0 ? (

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

              {companyJobs.map((job) => (
                <JobCard
                  key={job.job_id}
                  job={job}
                />
              ))}

            </div>

          ) : (

            <p className="bg-white rounded-xl p-8 text-slate-500">
              No current job openings.
            </p>

          )}

        </section>

      </div>
    </main>
  );
}