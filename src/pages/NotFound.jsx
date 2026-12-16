
import { Link } from "react-router-dom";

import {
  SearchX,
  Home,
  BriefcaseBusiness,
} from "lucide-react";

export default function NotFound() {
  return (
    <main className="min-h-[75vh] bg-slate-50 flex items-center justify-center px-6 py-16">

      <div className="max-w-xl text-center">

        <div className="w-24 h-24 mx-auto bg-blue-100 text-blue-600 rounded-3xl flex items-center justify-center">

          <SearchX size={48} />

        </div>

        <h1 className="text-8xl md:text-9xl font-extrabold text-blue-600 mt-6">
          404
        </h1>

        <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mt-4">
          Page Not Found
        </h2>

        <p className="text-slate-500 mt-5 leading-relaxed">
          The page you are looking for does not exist or may
          have been moved. You can return to the homepage
          or explore available job opportunities.
        </p>

        <div className="flex flex-wrap justify-center gap-4 mt-8">

          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-4 rounded-xl font-semibold transition"
          >
            <Home size={20} />
            Back to Home
          </Link>

          <Link
            to="/jobs"
            className="inline-flex items-center gap-2 bg-white border border-blue-600 text-blue-600 hover:bg-blue-50 px-6 py-4 rounded-xl font-semibold transition"
          >
            <BriefcaseBusiness size={20} />
            Explore Jobs
          </Link>

        </div>

      </div>

    </main>
  );
}
