import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Search,
  MapPin,
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  LayoutGrid,
  Code2,
  Database,
  Cloud,
  Palette,
  ShieldCheck,
  UserRound,
  TrendingUp,
  FileText,
  Bookmark,
  CheckCircle2,
} from "lucide-react";

import useJobs from "../hooks/useJobs";
import useAuth from "../hooks/useAuth";

import CompanyLogo from "../components/CompanyLogo";

import {
  cleanDisplayName,
} from "../utils/formatters";

import "../styles/theme.css";

const categoryIcons = {
  "Software Development": Code2,
  "Data Science": Database,
  "Cloud Computing": Cloud,
  Design: Palette,
  Cybersecurity: ShieldCheck,
  "Human Resources": UserRound,
  "Business Management": TrendingUp,
};

const sectionClass =
  "max-w-7xl mx-auto px-5 sm:px-8 lg:px-12";

const buttonClass =
  "inline-flex items-center justify-center gap-2 rounded-full bg-[#795478] px-6 py-3.5 text-sm font-medium text-white hover:bg-[#674566] transition";

const linkClass =
  "inline-flex items-center gap-2 text-sm font-medium text-[#795478] hover:text-[#382C3B] transition";

export default function Home() {
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");

  const navigate = useNavigate();

  const { database } = useJobs();

  const { isAuthenticated, isCandidate } = useAuth();

  const jobs = database.jobs || [];
  const companies = database.companies || [];
  const categories = database.categories || [];

  const featuredJobs = [...jobs]
    .sort(
      (a, b) =>
        Number(b.job_id) - Number(a.job_id)
    )
    .slice(0, 3);

  const dashboardPath = isCandidate
    ? "/candidate/dashboard"
    : "/recruiter/dashboard";

  const startPath = isAuthenticated
    ? dashboardPath
    : "/register";

  const stats = [
    {
      value: jobs.length,
      label: "Job opportunities",
      Icon: BriefcaseBusiness,
    },
    {
      value: companies.length,
      label: "Companies",
      Icon: Building2,
    },
    {
      value: categories.length,
      label: "Career categories",
      Icon: LayoutGrid,
    },
  ];

  function getCompany(job) {
    return companies.find(
      (item) =>
        Number(item.company_id) ===
        Number(job.company_id)
    );
  }

  function getCompanyName(job) {
    return cleanDisplayName(
      getCompany(job)?.company_name ||
        job.company_name ||
        "Company"
    );
  }

  function handleSearch(event) {
    event.preventDefault();

    const params = new URLSearchParams();

    if (keyword.trim()) {
      params.set("keyword", keyword.trim());
    }

    if (location.trim()) {
      params.set("location", location.trim());
    }

    const query = params.toString();

    navigate(query ? `/jobs?${query}` : "/jobs");
  }

  return (
    <div className="bg-[#FFF8FA] text-[#382C3B] font-serif">

      

      {/* HERO SECTION */}

      <section
        className={`${sectionClass} pt-14 pb-16 md:pt-20 md:pb-24`}
      >

        <div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-12 lg:gap-16 items-center">

          {/* HERO CONTENT */}

          <div>

            <h1 className="editorial-heading text-5xl sm:text-6xl lg:text-7xl leading-[1.1]">

              Find work that

              <span className="block italic text-[#795478]">
                feels right.
              </span>

            </h1>

            <p className="mt-6 max-w-xl text-base md:text-lg leading-relaxed text-[#6B5D70]">
              Discover meaningful opportunities,
              explore companies and take the next
              step in your professional journey.
            </p>

            {/* JOB SEARCH */}

            <form
              onSubmit={handleSearch}
              className="mt-8 rounded-2xl border border-[#EADCE8] bg-white p-3 shadow-sm"
            >

              <div className="grid sm:grid-cols-2 gap-3">

                <label className="flex items-center gap-3 rounded-xl bg-[#FFF8FA] px-4 py-3.5">

                  <Search
                    size={19}
                    className="shrink-0 text-[#795478]"
                  />

                  <input
                    type="text"
                    aria-label="Job title or keyword"
                    placeholder="Job title or keyword"
                    value={keyword}
                    onChange={(event) =>
                      setKeyword(event.target.value)
                    }
                    className="w-full min-w-0 bg-transparent text-sm outline-none"
                  />

                </label>

                <label className="flex items-center gap-3 rounded-xl bg-[#FFF8FA] px-4 py-3.5">

                  <MapPin
                    size={19}
                    className="shrink-0 text-[#795478]"
                  />

                  <input
                    type="text"
                    aria-label="Location"
                    placeholder="City or location"
                    value={location}
                    onChange={(event) =>
                      setLocation(event.target.value)
                    }
                    className="w-full min-w-0 bg-transparent text-sm outline-none"
                  />

                </label>

              </div>

              <button
                type="submit"
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#795478] py-3.5 text-sm font-medium text-white hover:bg-[#674566]"
              >
                Explore jobs
                <ArrowRight size={18} />
              </button>

            </form>

            {/* POPULAR SEARCHES */}

            <div className="flex flex-wrap items-center gap-2 mt-5 text-sm">

              <span className="text-[#6B5D70]">
                Popular:
              </span>

              {[
                "Python",
                "Java",
                "Data Analyst",
                "DevOps",
              ].map((item) => (

                <Link
                  key={item}
                  to={`/jobs?keyword=${encodeURIComponent(item)}`}
                  className="rounded-full border border-[#EADCE8] px-3 py-1.5 text-xs text-[#795478] hover:bg-[#F4DCE5]"
                >
                  {item}
                </Link>

              ))}

            </div>

          </div>

          {/* FEATURED JOBS */}

          <aside className="rounded-[32px] bg-[#E8DFF5]/80 border border-white/70 p-5 sm:p-8">

            <div className="flex items-center justify-between gap-3 mb-6">

              <div>

                <h2 className="editorial-heading text-3xl">
                  Jobs to explore
                </h2>

                <p className="text-sm mt-1 text-[#6B5D70]">
                  Explore career opportunities
                </p>

              </div>

              <div className="rounded-full bg-white p-3 text-[#795478]">
                <BriefcaseBusiness size={23} />
              </div>

            </div>

            <div className="space-y-3">

              {featuredJobs.length === 0 ? (

                <div className="rounded-2xl bg-white p-6 text-sm text-[#6B5D70]">

                  No jobs to display yet.

                  <Link
                    to="/jobs"
                    className="block mt-3 font-medium text-[#795478]"
                  >
                    Browse jobs
                  </Link>

                </div>

              ) : (

                featuredJobs.map((job) => (

                  <Link
                    key={job.job_id}
                    to={`/jobs/${job.job_id}`}
                    className="group flex items-start gap-4 rounded-2xl border border-white bg-white/90 p-4 hover:border-[#D5B5D8] transition"
                  >

                    <CompanyLogo
                      company={getCompany(job)}
                      name={getCompanyName(job)}
                      size={50}
                    />

                    <div className="flex-1 min-w-0">

                      <h3 className="font-serif font-medium text-base group-hover:text-[#795478]">
                        {cleanDisplayName(job.job_title)}
                      </h3>

                      <p className="text-sm mt-1 text-[#6B5D70]">
                        {getCompanyName(job)}
                      </p>

                      <div className="flex flex-wrap gap-x-3 gap-y-1 mt-3 text-xs text-[#795478]">

                        <span className="flex items-center gap-1">
                          <MapPin size={13} />
                          {job.location}
                        </span>

                        <span>
                          {job.job_type}
                        </span>

                      </div>

                    </div>

                    <ArrowUpRight
                      size={18}
                      className="text-[#795478] shrink-0"
                    />

                  </Link>

                ))

              )}

            </div>

            <Link
              to="/jobs"
              className="mt-6 flex items-center justify-center gap-2 text-sm font-medium text-[#795478]"
            >
              View all opportunities
              <ArrowRight size={17} />
            </Link>

          </aside>

        </div>

      </section>

      {/* DATABASE STATISTICS */}

      <section className="border-y border-[#EADCE8] bg-white/80">

        <div
          className={`${sectionClass} grid grid-cols-1 sm:grid-cols-3 py-8 gap-8`}
        >

          {stats.map(({ value, label, Icon }) => (

            <div
              key={label}
              className="flex items-center justify-center sm:justify-start gap-4"
            >

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F4DCE5] text-[#795478]">
                <Icon size={22} />
              </div>

              <div>

                <p className="editorial-heading text-3xl">
                  {value}
                </p>

                <p className="text-sm text-[#6B5D70]">
                  {label}
                </p>

              </div>

            </div>

          ))}

        </div>

      </section>

      {/* CAREER CATEGORIES */}

      <section className={`${sectionClass} py-16 md:py-24`}>

        <div className="flex flex-wrap justify-between items-end gap-4 mb-8">

          <div>

            <h2 className="editorial-heading text-4xl md:text-5xl">
              Find your direction.
            </h2>

            <p className="mt-3 text-base text-[#6B5D70]">
              Explore opportunities by career category.
            </p>

          </div>

          <Link to="/categories" className={linkClass}>
            All categories
            <ArrowRight size={17} />
          </Link>

        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

          {categories.slice(0, 6).map((category, index) => {

            const Icon =
              categoryIcons[category.category_name] ||
              BriefcaseBusiness;

            const jobCount = jobs.filter(
              (job) =>
                Number(job.category_id) ===
                Number(category.category_id)
            ).length;

            return (

              <Link
                key={category.category_id}
                to={`/jobs?category=${encodeURIComponent(
                  category.category_name
                )}`}
                className="home-link-card group rounded-2xl border border-[#EADCE8] bg-white p-5"
              >

                <div className="flex items-center gap-4">

                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-[#795478] ${
                      index % 2 === 0
                        ? "bg-[#F4DCE5]"
                        : "bg-[#E8DFF5]"
                    }`}
                  >
                    <Icon size={23} />
                  </div>

                  <div className="flex-1 min-w-0">

                    <h3 className="font-serif font-medium text-base">
                      {category.category_name}
                    </h3>

                    <p className="text-sm mt-2 text-[#6B5D70]">
                      {jobCount}{" "}
                      {jobCount === 1 ? "job" : "jobs"}
                    </p>

                  </div>

                  <ArrowUpRight
                    size={19}
                    className="text-[#795478] shrink-0"
                  />

                </div>

              </Link>

            );

          })}

        </div>

        {categories.length === 0 && (
          <p className="text-sm text-[#6B5D70]">
            No categories available yet.
          </p>
        )}

      </section>

      {/* COMPANIES */}

      <section className="bg-[#F8EFF5]/80 py-16 md:py-20">

        <div className={sectionClass}>

          <div className="flex flex-wrap justify-between items-end gap-4 mb-9">

            <div>

              <h2 className="editorial-heading text-4xl md:text-5xl">
                Meet the companies.
              </h2>

              <p className="text-base text-[#6B5D70] mt-3">
                Discover employers and explore career paths.
              </p>

            </div>

            <Link to="/companies" className={linkClass}>
              All companies
              <ArrowRight size={17} />
            </Link>

          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">

            {companies.slice(0, 4).map((company) => {

              const jobCount = jobs.filter(
                (job) =>
                  Number(job.company_id) ===
                  Number(company.company_id)
              ).length;

              return (

                <Link
                  key={company.company_id}
                  to={`/companies/${company.company_id}`}
                  className="home-link-card rounded-2xl border border-[#EADCE8] bg-white p-6"
                >

                  <div className="flex items-start justify-between">

                    <CompanyLogo
                      company={company}
                      size={64}
                    />

                    <ArrowUpRight
                      size={18}
                      className="text-[#795478]"
                    />

                  </div>

                  <h3 className="font-serif text-xl font-medium mt-5">
                    {cleanDisplayName(company.company_name)}
                  </h3>

                  <p className="mt-2 text-sm text-[#6B5D70]">
                    {company.industry || "Organization"}
                  </p>

                  <p className="mt-4 text-sm font-medium text-[#795478]">
                    {jobCount} listed{" "}
                    {jobCount === 1 ? "position" : "positions"}
                  </p>

                </Link>

              );

            })}

          </div>

          {companies.length === 0 && (
            <p className="text-sm text-[#6B5D70]">
              No companies available yet.
            </p>
          )}

        </div>

      </section>

      {/* HOW IT WORKS */}

      <section className={`${sectionClass} py-16 md:py-24`}>

        <div className="grid lg:grid-cols-[0.8fr_1.2fr] gap-10">

          <div>

            <h2 className="editorial-heading text-4xl md:text-5xl">

              Your next step,

              <span className="block italic text-[#795478]">
                made simpler.
              </span>

            </h2>

            <Link
              to={startPath}
              className={`${buttonClass} mt-6`}
            >

              {isAuthenticated
                ? "Go to dashboard"
                : "Create your account"}

              <ArrowRight size={17} />

            </Link>

          </div>

          <div className="divide-y divide-[#EADCE8] border-y border-[#EADCE8]">

            {[
              {
                Icon: FileText,
                title: "Build your profile",
                description:
                  "Manage your resume, qualifications and professional skills.",
              },
              {
                Icon: Bookmark,
                title: "Discover and save jobs",
                description:
                  "Find opportunities that suit your interests and revisit your favorites.",
              },
              {
                Icon: CheckCircle2,
                title: "Apply and track",
                description:
                  "Follow applications, interviews and job offers from your dashboard.",
              },
            ].map(({ Icon, title, description }) => (

              <div key={title} className="flex gap-4 py-6">

                <div className="rounded-xl bg-[#F4DCE5] p-3 text-[#795478] h-fit">
                  <Icon size={23} />
                </div>

                <div>

                  <h3 className="font-serif text-lg font-medium">
                    {title}
                  </h3>

                  <p className="text-sm text-[#6B5D70] mt-2 leading-relaxed">
                    {description}
                  </p>

                </div>

              </div>

            ))}

          </div>

        </div>

      </section>

      {/* FINAL CALL TO ACTION */}

      <section className={`${sectionClass} pb-16 md:pb-24`}>

        <div className="rounded-[28px] bg-[#795478] px-7 py-10 md:px-12 md:py-14 flex flex-col md:flex-row md:items-center md:justify-between gap-6 text-white">

          <div>

            <h2 className="editorial-heading text-4xl">
              Your future starts here.
            </h2>

            <p className="mt-3 text-base text-[#F4DCE5]">
              Find an opportunity worth pursuing.
            </p>

          </div>

          <Link
            to="/jobs"
            className="inline-flex w-fit items-center gap-2 rounded-full bg-white px-6 py-3.5 font-medium text-sm text-[#795478] hover:bg-[#F4DCE5]"
          >
            Browse opportunities
            <ArrowUpRight size={18} />
          </Link>

        </div>

      </section>

          <footer className="px-5 py-4 text-center text-xs text-[#796A79]">
        Academic project. Listings are illustrative and not actual vacancies.
      </footer>
</div>
  );
}
