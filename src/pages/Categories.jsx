import { Link } from "react-router-dom";

import {
  Code2,
  Database,
  Cloud,
  Palette,
  ShieldCheck,
  Users,
  TrendingUp,
  Briefcase,
  ArrowRight,
} from "lucide-react";

import useJobs from "../hooks/useJobs";

const categoryIcons = {
  "Software Development": Code2,
  "Data Science": Database,
  "Cloud Computing": Cloud,
  "Design": Palette,
  "Cybersecurity": ShieldCheck,
  "Human Resources": Users,
  "Business Management": TrendingUp,
};

export default function Categories() {
  const { database } = useJobs();

  return (
    <main className="bg-slate-50 min-h-screen">

      <section className="bg-slate-900 text-white py-16">

        <div className="max-w-7xl mx-auto px-6">

          <p className="text-blue-300 font-semibold mb-3">
            FIND YOUR CAREER PATH
          </p>

          <h1 className="text-4xl md:text-5xl font-bold">
            Job Categories
          </h1>

          <p className="text-slate-300 mt-4">
            Explore opportunities based on your skills,
            interests and professional goals.
          </p>

        </div>

      </section>

      <section className="max-w-7xl mx-auto px-6 py-12">

        <p className="text-slate-600 font-semibold mb-6">
          {database.categories.length} available categories
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

          {database.categories.map((category) => {
            const Icon =
              categoryIcons[category.category_name] ||
              Briefcase;

            const jobCount = database.jobs.filter(
              (job) =>
                job.category_id === category.category_id
            ).length;

            return (
              <Link
                key={category.category_id}
                to={`/jobs?category=${encodeURIComponent(
                  category.category_name
                )}`}
                className="bg-white border border-slate-200 rounded-2xl p-6 hover:border-blue-500 hover:shadow-lg transition-all"
              >

                <div className="w-14 h-14 bg-blue-50 text-blue-700 rounded-xl flex items-center justify-center">

                  <Icon size={28} />

                </div>

                <h2 className="text-xl font-bold mt-5">
                  {category.category_name}
                </h2>

                <p className="text-slate-500 text-sm mt-3">
                  {category.description}
                </p>

                <div className="flex items-center justify-between mt-6">

                  <span className="text-blue-700 font-semibold">
                    {jobCount} jobs available
                  </span>

                  <ArrowRight
                    size={20}
                    className="text-blue-700"
                  />

                </div>

              </Link>
            );
          })}

        </div>

      </section>

    </main>
  );
}