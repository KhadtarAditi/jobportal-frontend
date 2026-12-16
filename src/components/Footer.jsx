import { Link } from "react-router-dom";
import { BriefcaseBusiness } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-300">
      <div className="max-w-7xl mx-auto px-6 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

        <div>
          <div className="flex items-center gap-2 text-white mb-4">
            <BriefcaseBusiness className="text-blue-400" />
            <h2 className="text-2xl font-bold">JobPortal.</h2>
          </div>

          <p className="text-sm leading-relaxed">
            Connecting talented individuals with meaningful
            career opportunities and helping companies
            discover the right candidates.
          </p>
        </div>

        <div>
          <h3 className="text-white font-semibold mb-4">
            Quick Links
          </h3>

          <div className="flex flex-col gap-3 text-sm">
            <Link to="/">Home</Link>
            <Link to="/about">About Us</Link>
            <Link to="/jobs">Explore Jobs</Link>
            <Link to="/companies">Companies</Link>
            <Link to="/categories">Categories</Link>
          </div>
        </div>

        <div>
          <h3 className="text-white font-semibold mb-4">
            For Candidates
          </h3>

          <div className="flex flex-col gap-3 text-sm">
            <Link to="/register">Create Account</Link>
            <Link to="/login">Sign In</Link>
            <Link to="/jobs">Find Jobs</Link>
            <Link to="/faq">FAQs</Link>
          </div>
        </div>

        <div>
          <h3 className="text-white font-semibold mb-4">
            Get in Touch
          </h3>

          <div className="flex flex-col gap-3 text-sm">
            <Link to="/contact">Contact Us</Link>
            <p>Navi Mumbai, Maharashtra</p>
            <p>Academic Project</p>
            <p>Job Portal Management System</p>
          </div>
        </div>

      </div>

      <div className="border-t border-slate-800 text-center py-6 text-sm">
        © {new Date().getFullYear()} JobPortal.
        All rights reserved.
      </div>
    </footer>
  );
}