import { Link } from "react-router-dom";

import {
  BriefcaseBusiness,
  Users,
  CalendarDays,
  ClipboardList,
  Gift,
  UserCheck,
  ArrowUpRight,
} from "lucide-react";

import AnimatedNumber from "../components/AnimatedNumber";

import useAuth from "../hooks/useAuth";

import useApiResource, {
  asList,
} from "../hooks/useApiResource";


export default function RecruiterDashboard() {

  const {
    recruiter,
    currentUser,
  } = useAuth();

  const scope = currentUser?.user_id;

  const dashboard = useApiResource(
    "/recruiter/dashboard/",
    true,
    scope
  );

  const applicationsResource = useApiResource(
    "/recruiter/applications/",
    true,
    scope
  );

  const applications = asList(
    applicationsResource.data
  );

  const stats = [
    {
      label: "Posted jobs",
      valueKey: "total_jobs",
      Icon: BriefcaseBusiness,
      path: "/recruiter/jobs",
    },
    {
      label: "Applications",
      valueKey: "total_applications",
      Icon: Users,
      path: "/recruiter/applications",
    },
    {
      label: "Shortlisted",
      valueKey: "shortlisted",
      Icon: UserCheck,
      path: "/recruiter/applications",
    },
    {
      label: "Scheduled interviews",
      valueKey: "scheduled_interviews",
      Icon: CalendarDays,
      path: "/recruiter/interviews",
    },
    {
      label: "Assessments",
      valueKey: "total_assessments",
      Icon: ClipboardList,
      path: "/recruiter/assessments",
    },
    {
      label: "Job offers",
      valueKey: "total_offers",
      Icon: Gift,
      path: "/recruiter/job-offers",
    },
  ];

  const recentApplications = [...applications]
    .sort((a, b) =>
      String(b.applied_at).localeCompare(
        String(a.applied_at)
      )
    )
    .slice(0, 5);


  return (

    <div className="space-y-8 text-[#493448]">

      {/* WELCOME BANNER */}

      <section className="relative overflow-hidden bg-gradient-to-br from-[#F4DCE5]/85 via-[#E8DFF5]/70 to-white/70 rounded-3xl backdrop-blur-xl px-8 py-10 md:p-12">

        <div
          aria-hidden="true"
          className="absolute -top-20 -right-20 w-72 h-72 bg-white/40 blur-3xl rounded-full pointer-events-none"
        />

        <div className="relative">

          <h1 className="font-serif text-4xl md:text-5xl motion-safe:animate-[jp-fade-up_500ms_ease]">

            Hello,{" "}

            {recruiter?.first_name ||
              currentUser?.username}.

          </h1>

          <p className="mt-4 text-[#796A79]">

            Manage your hiring activity and recruitment
            pipeline.

          </p>

          <Link
            to="/recruiter/jobs"
            className="inline-flex items-center gap-3 bg-[#795478] hover:bg-[#674566] text-white px-5 py-3 rounded-xl mt-6"
          >

            Manage jobs

            <ArrowUpRight size={18} />

          </Link>

        </div>

      </section>


      {/* API ERROR */}

      {dashboard.error && (

        <div
          role="alert"
          className="bg-red-50 text-red-700 rounded-xl p-4"
        >

          {dashboard.error}

        </div>

      )}


      {/* ANIMATED MYSQL STATISTICS */}

      <section className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">

        {stats.map(
          ({ label, valueKey, Icon, path }, index) => (

            <Link
              key={label}
              to={path}
              className="group pastel-card bg-white/75 backdrop-blur-xl border border-[#E8DFF5] rounded-2xl p-6 hover:border-[#D5B5D8] transition-all duration-300"
            >

              <div className="flex justify-between items-center">

                <div
                  className={`text-[#795478] rounded-xl p-3 transition-colors duration-300 ${
                    index % 2 === 0
                      ? "bg-[#F4DCE5]"
                      : "bg-[#E8DFF5]"
                  }`}
                >

                  <Icon size={24} />

                </div>

                <ArrowUpRight
                  size={18}
                  className="text-[#795478] transition-transform motion-safe:group-hover:translate-x-1"
                />

              </div>

              {dashboard.loading ? (

                <div
                  role="status"
                  aria-label={`Loading ${label}`}
                  className="h-8 w-16 mt-5 bg-[#E8DFF5] rounded-lg motion-safe:animate-pulse"
                />

              ) : (

                <p className="text-4xl font-semibold mt-5">

                  <AnimatedNumber
                    value={
                      dashboard.error
                        ? null
                        : dashboard.data?.[valueKey] ?? null
                    }
                    duration={800}
                  />

                </p>

              )}

              <p className="text-[#796A79] text-sm mt-1">

                {label}

              </p>

            </Link>

          )
        )}

      </section>


      {/* RECENT APPLICANTS */}

      <section className="bg-white/80 backdrop-blur-xl rounded-2xl border border-[#E8DFF5] overflow-hidden">

        <div className="flex items-center justify-between p-6 gap-3 border-b border-[#E8DFF5]">

          <h2 className="text-xl font-semibold">

            Recent applicants

          </h2>

          <Link
            to="/recruiter/applications"
            className="text-sm text-[#795478] font-semibold"
          >

            View all

          </Link>

        </div>

        {applicationsResource.loading ? (

          <div
            role="status"
            aria-label="Loading applicants"
            className="p-6 space-y-4"
          >

            {[1, 2, 3].map((value) => (

              <div
                key={value}
                className="h-12 bg-[#E8DFF5]/50 rounded-xl motion-safe:animate-pulse"
              />

            ))}

          </div>

        ) : applicationsResource.error ? (

          <p className="p-6 text-red-600">

            {applicationsResource.error}

          </p>

        ) : recentApplications.length === 0 ? (

          <div className="p-10 text-center">

            <Users
              size={32}
              className="mx-auto mb-4 text-[#B58BB9]"
            />

            <p className="text-[#796A79]">

              No applications received yet.

            </p>

          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full text-sm text-left">

              <thead className="bg-[#FFF8FA]">

                <tr>
                  <th className="p-4">Candidate</th>
                  <th className="p-4">Job title</th>
                  <th className="p-4">Qualification</th>
                  <th className="p-4">Status</th>
                </tr>

              </thead>

              <tbody>

                {recentApplications.map((item) => (

                  <tr
                    key={item.application_id}
                    className="border-t border-[#E8DFF5] hover:bg-[#FFF8FA] transition-colors"
                  >

                    <td className="p-4 font-medium">

                      {item.first_name} {item.last_name}

                    </td>

                    <td className="p-4">

                      {item.job_title}

                    </td>

                    <td className="p-4">

                      {item.qualification || "Not specified"}

                    </td>

                    <td className="p-4">

                      <span
                        className={`inline-block px-3 py-1.5 rounded-full text-xs whitespace-nowrap ${
                          item.application_status === "Rejected"
                            ? "bg-red-50 text-red-700"
                            : ["Selected", "Shortlisted"].includes(
                                item.application_status
                              )
                              ? "bg-green-50 text-green-700"
                              : "bg-[#F4DCE5] text-[#795478]"
                        }`}
                      >

                        {item.application_status}

                      </span>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </section>

    </div>

  );
}