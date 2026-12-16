import { useState } from "react";
import { Search, Building2 } from "lucide-react";
import useJobs from "../hooks/useJobs";
import CompanyCard from "../components/CompanyCard";

export default function Companies() {
  const { database } = useJobs();

  const [search, setSearch] = useState("");
  const [industry, setIndustry] = useState("");

  const industries = [
    ...new Set(
      database.companies.map((company) => company.industry)
    ),
  ];

  const filteredCompanies = database.companies.filter(
    (company) => {
      const text = [
        company.company_name,
        company.industry,
        company.address,
      ].join(" ").toLowerCase();

      return (
        text.includes(search.toLowerCase().trim()) &&
        (!industry || company.industry === industry)
      );
    }
  );

  return (
    <main className="bg-slate-50 min-h-screen">

      <section className="bg-slate-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-6">

          <p className="text-blue-300 font-semibold mb-3">
            DISCOVER EMPLOYERS
          </p>

          <h1 className="text-4xl md:text-5xl font-bold">
            Explore Companies
          </h1>

          <p className="text-slate-300 mt-4">
            Discover organizations and explore career
            opportunities across different industries.
          </p>

        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-10">

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-xl p-4">

            <Search size={20} className="text-slate-400" />

            <input
              type="text"
              aria-label="Search companies"
              placeholder="Search company or location"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full outline-none"
            />

          </div>

          <select
            aria-label="Filter by industry"
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
            className="bg-white border border-slate-200 rounded-xl p-4"
          >

            <option value="">All Industries</option>

            {industries.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}

          </select>

        </div>

        <p className="text-slate-600 font-semibold my-6">
          {filteredCompanies.length} companies found
        </p>

        {filteredCompanies.length > 0 ? (

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

            {filteredCompanies.map((company) => (
              <CompanyCard
                key={company.company_id}
                company={company}
              />
            ))}

          </div>

        ) : (

          <div className="text-center bg-white border border-slate-200 rounded-2xl py-16">

            <Building2
              size={48}
              className="mx-auto text-slate-400"
            />

            <h2 className="text-xl font-bold mt-4">
              No companies found
            </h2>

            <button
              onClick={() => {
                setSearch("");
                setIndustry("");
              }}
              className="mt-5 text-blue-700 font-semibold"
            >
              Clear Filters
            </button>

          </div>

        )}

      </section>
    </main>
  );
}