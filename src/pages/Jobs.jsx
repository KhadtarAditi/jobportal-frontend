import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal, SearchX } from "lucide-react";

import useJobs from "../hooks/useJobs";
import JobCard from "../components/JobCard";
import SearchBar from "../components/SearchBar";

export default function Jobs() {
  const { database } = useJobs();

  const [params, setParams] = useSearchParams();

  const keyword = params.get("keyword") || "";
  const location = params.get("location") || "";
  const category = params.get("category") || "";
  const jobType = params.get("type") || "";
  const sort = params.get("sort") || "default";

  function updateFilter(key, value) {
    setParams((previous) => {
      const next = new URLSearchParams(previous);

      if (value) {
        next.set(key, value);
      } else {
        next.delete(key);
      }

      return next;
    });
  }

  function clearFilters() {
    setParams({});
  }

  const filteredJobs = database.jobs.filter((job) => {
    const company = database.companies.find(
      (item) => item.company_id === job.company_id
    );

    const jobCategory = database.categories.find(
      (item) => item.category_id === job.category_id
    );

    const searchableText = [
      job.job_title,
      job.job_description,
      company?.company_name,
      jobCategory?.category_name,
    ]
      .join(" ")
      .toLowerCase();

    const matchesKeyword = searchableText.includes(
      keyword.toLowerCase().trim()
    );

    const matchesLocation = job.location
      .toLowerCase()
      .includes(location.toLowerCase().trim());

    const matchesCategory =
      !category ||
      String(job.category_id) === category ||
      jobCategory?.category_name.toLowerCase() ===
        category.toLowerCase();

    const matchesType =
      !jobType || job.job_type === jobType;

    return (
      matchesKeyword &&
      matchesLocation &&
      matchesCategory &&
      matchesType
    );
  });

  const sortedJobs = [...filteredJobs].sort((a, b) => {
    if (sort === "salary-high") {
      return b.salary - a.salary;
    }

    if (sort === "salary-low") {
      return a.salary - b.salary;
    }

    if (sort === "title") {
      return a.job_title.localeCompare(b.job_title);
    }

    return a.job_id - b.job_id;
  });

  return (
    <main className="bg-slate-50 min-h-screen">

      <section className="bg-slate-900 text-white py-16">

        <div className="max-w-7xl mx-auto px-6">

          <p className="text-blue-300 font-semibold mb-3">
            CAREER OPPORTUNITIES
          </p>

          <h1 className="text-4xl md:text-5xl font-bold">
            Explore Jobs
          </h1>

          <p className="text-slate-300 mt-4">
            Discover opportunities that match your
            interests and career goals.
          </p>

        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-10">

        <SearchBar
          keyword={keyword}
          location={location}
          onKeywordChange={(value) =>
            updateFilter("keyword", value)
          }
          onLocationChange={(value) =>
            updateFilter("location", value)
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-[250px_1fr] gap-8 mt-8">

          {/* FILTER SIDEBAR */}

          <aside className="bg-white border border-slate-200 rounded-2xl p-5 h-fit">

            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <SlidersHorizontal size={20} />
              Filters
            </h2>

            <div className="mt-6">

              <label
                htmlFor="category"
                className="font-semibold text-sm text-slate-700"
              >
                Category
              </label>

              <select
                id="category"
                value={category}
                onChange={(e) =>
                  updateFilter("category", e.target.value)
                }
                className="w-full border border-slate-200 rounded-lg p-3 mt-2"
              >
                <option value="">All categories</option>

                {database.categories.map((item) => (
                  <option
                    key={item.category_id}
                    value={item.category_name}
                  >
                    {item.category_name}
                  </option>
                ))}

              </select>
            </div>

            <div className="mt-6">

              <label
                htmlFor="job-type"
                className="font-semibold text-sm text-slate-700"
              >
                Job Type
              </label>

              <select
                id="job-type"
                value={jobType}
                onChange={(e) =>
                  updateFilter("type", e.target.value)
                }
                className="w-full border border-slate-200 rounded-lg p-3 mt-2"
              >
                <option value="">All types</option>

                {[...new Set(
                  database.jobs.map((job) => job.job_type)
                )].map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}

              </select>
            </div>

            <button
              onClick={clearFilters}
              className="w-full mt-6 border border-blue-700 text-blue-700 font-semibold rounded-lg py-3 hover:bg-blue-50"
            >
              Clear Filters
            </button>

          </aside>

          {/* JOB RESULTS */}

          <div>

            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">

              <p className="font-semibold text-slate-700">
                {sortedJobs.length} jobs found
              </p>

              <select
                aria-label="Sort jobs"
                value={sort}
                onChange={(e) =>
                  updateFilter("sort", e.target.value)
                }
                className="bg-white border border-slate-200 rounded-lg p-3 text-sm"
              >
                <option value="default">Default order</option>
                <option value="salary-high">
                  Salary: High to Low
                </option>
                <option value="salary-low">
                  Salary: Low to High
                </option>
                <option value="title">
                  Job Title: A-Z
                </option>
              </select>

            </div>

            {sortedJobs.length > 0 ? (

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

                {sortedJobs.map((job) => (
                  <JobCard
                    key={job.job_id}
                    job={job}
                  />
                ))}

              </div>

            ) : (

              <div className="bg-white rounded-2xl border border-slate-200 text-center py-16 px-6">

                <SearchX
                  size={48}
                  className="mx-auto text-slate-400"
                />

                <h2 className="text-xl font-bold mt-4">
                  No jobs found
                </h2>

                <p className="text-slate-500 mt-2">
                  Try changing your search or filters.
                </p>

                <button
                  onClick={clearFilters}
                  className="bg-blue-700 text-white px-5 py-3 rounded-lg mt-6"
                >
                  Reset Filters
                </button>

              </div>

            )}

          </div>
        </div>
      </section>
    </main>
  );
}