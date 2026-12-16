import {
  Target,
  Eye,
  Database,
  Users,
  ShieldCheck,
  Zap,
} from "lucide-react";

export default function About() {
  const features = [
    {
      icon: Database,
      title: "Structured Data",
      description: "Designed around 14 interconnected MySQL database tables.",
    },
    {
      icon: Users,
      title: "User-Centric Platform",
      description: "Dedicated experiences for candidates and recruiters.",
    },
    {
      icon: ShieldCheck,
      title: "Data Integrity",
      description: "A relational database design with primary and foreign keys.",
    },
    {
      icon: Zap,
      title: "Efficient Recruitment",
      description: "Simplified job discovery and application management.",
    },
  ];

  return (
    <>
      <section className="bg-gradient-to-br from-blue-50 to-indigo-100 py-24 text-center px-6">
        <span className="text-blue-600 font-semibold">
          ABOUT JOBPORTAL
        </span>

        <h1 className="text-5xl font-bold text-slate-900 mt-4">
          Connecting Talent with Opportunity
        </h1>

        <p className="max-w-3xl mx-auto mt-6 text-lg text-slate-600">
          JobPortal is an academic recruitment management
          platform designed to simplify the hiring process
          and connect job seekers with employers.
        </p>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-20">

        <div className="grid md:grid-cols-2 gap-8">

          <div className="bg-white border border-slate-200 rounded-2xl p-8">
            <Target size={40} className="text-blue-600" />

            <h2 className="text-2xl font-bold mt-5">
              Our Mission
            </h2>

            <p className="text-slate-600 mt-4 leading-relaxed">
              To simplify recruitment through a centralized
              platform that enables efficient job searching,
              application tracking, interview management
              and recruitment workflows.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-8">
            <Eye size={40} className="text-blue-600" />

            <h2 className="text-2xl font-bold mt-5">
              Our Vision
            </h2>

            <p className="text-slate-600 mt-4 leading-relaxed">
              To demonstrate how modern web technologies
              and relational database systems can create
              accessible and organized recruitment experiences.
            </p>
          </div>

        </div>

        <h2 className="text-3xl font-bold text-center mt-20 mb-10">
          What Makes JobPortal Different
        </h2>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">

          {features.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="bg-white border border-slate-200 rounded-2xl p-6"
            >
              <Icon size={30} className="text-blue-600" />

              <h3 className="font-bold mt-5">{title}</h3>

              <p className="text-sm text-slate-500 mt-3 leading-relaxed">
                {description}
              </p>
            </div>
          ))}

        </div>

        <div className="mt-16 bg-blue-50 rounded-2xl p-8 text-center">
          <h2 className="text-2xl font-bold text-blue-900">
            Our Academic Project
          </h2>

          <p className="mt-4 text-slate-600">
            Developed by a team of seven students as a
            Job Portal Management System using MySQL,
            React, Vite and Tailwind CSS.
          </p>
        </div>

      </section>
    </>
  );
}