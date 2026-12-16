import { Link } from "react-router-dom";

import {
  BriefcaseBusiness,
  Bookmark,
  CalendarDays,
  Gift,
  ArrowUpRight,
  UserRound,
  FileText,
} from "lucide-react";

import AnimatedNumber from "../components/AnimatedNumber";

import useAuth from "../hooks/useAuth";

import useApiResource, {
  asList,
} from "../hooks/useApiResource";


export default function CandidateDashboard() {

  const {
    candidate,
    currentUser,
  } = useAuth();

  const scope = currentUser?.user_id;

  const applicationsResource = useApiResource(
    "/candidate/applications/",
    true,
    scope
  );

  const savedResource = useApiResource(
    "/candidate/saved-jobs/",
    true,
    scope
  );

  const interviewsResource = useApiResource(
    "/candidate/interviews/",
    true,
    scope
  );

  const offersResource = useApiResource(
    "/candidate/job-offers/",
    true,
    scope
  );

  const applications = asList(
    applicationsResource.data
  );

  const stats = [
    {
      label: "Applications",
      resource: applicationsResource,
      Icon: BriefcaseBusiness,
      path: "/candidate/applications",
    },
    {
      label: "Saved jobs",
      resource: savedResource,
      Icon: Bookmark,
      path: "/candidate/saved-jobs",
    },
    {
      label: "Interviews",
      resource: interviewsResource,
      Icon: CalendarDays,
      path: "/candidate/interviews",
    },
    {
      label: "Job offers",
      resource: offersResource,
      Icon: Gift,
      path: "/candidate/job-offers",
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

      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#E8DFF5]/85 via-[#F4DCE5]/65 to-white/70 backdrop-blur-xl px-8 py-10 md:p-12">

        <div
          aria-hidden="true"
          className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-white/35 blur-3xl pointer-events-none"
        />

        <div className="relative">

          <h1 className="font-serif text-4xl md:text-5xl motion-safe:animate-[jp-fade-up_500ms_ease]">

            Hello,{" "}

            {candidate?.first_name ||
              currentUser?.username}.

          </h1>

          <p className="mt-4 text-[#796A79] max-w-lg">

            Here's an overview of your applications
            and career opportunities.

          </p>

          <Link
            to="/jobs"
            className="inline-flex items-center gap-3 bg-[#795478] hover:bg-[#674566] text-white px-5 py-3 rounded-xl mt-6"
          >

            Explore jobs

            <ArrowUpRight size={18} />

          </Link>

        </div>

      </section>


      {/* ANIMATED LIVE COUNTERS */}

      <section className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">

        {stats.map(
          ({ label, resource, Icon, path }) => (

            <Link
              key={label}
              to={path}
              className="group pastel-card bg-white/75 backdrop-blur-xl rounded-2xl border border-[#E8DFF5] p-6 hover:border-[#D5B5D8] transition-all duration-300"
            >

              <div className="flex justify-between items-center">

                <div className="bg-[#F4DCE5] text-[#795478] rounded-xl p-3 transition-colors duration-300 group-hover:bg-[#E8DFF5]">

                  <Icon size={24} />

                </div>

                <ArrowUpRight
                  size={18}
                  className="text-[#795478] transition-transform motion-safe:group-hover:translate-x-1"
                />

              </div>

              {resource.loading ? (

                <div
                  role="status"
                  aria-label={`Loading ${label}`}
                  className="h-8 w-16 mt-5 bg-[#E8DFF5] rounded-lg motion-safe:animate-pulse"
                />

              ) : (

                <p className="text-4xl font-semibold mt-5">

                  <AnimatedNumber
                    value={
                      resource.error
                        ? null
                        : asList(resource.data).length
                    }
                  />

                </p>

              )}

              <p className="text-sm text-[#796A79] mt-1">
                {label}
              </p>

              {resource.error && (

                <p className="mt-2 text-xs text-red-600">
                  {resource.error}
                </p>

              )}

            </Link>

          )
        )}

      </section>


      {/* RECENT APPLICATIONS */}

      <section className="bg-white/80 backdrop-blur-xl rounded-2xl border border-[#E8DFF5] overflow-hidden">

        <div className="p-6 flex justify-between items-center gap-3 border-b border-[#E8DFF5]">

          <h2 className="text-xl font-semibold">

            Recent applications

          </h2>

          <Link
            to="/candidate/applications"
            className="text-sm text-[#795478] font-semibold"
          >

            View all

          </Link>

        </div>

        {applicationsResource.loading ? (

          <div
            role="status"
            aria-label="Loading applications"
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

            <BriefcaseBusiness
              size={32}
              className="mx-auto text-[#B58BB9] mb-4"
            />

            <p className="text-[#796A79]">

              You haven't submitted any applications yet.

            </p>

            <Link
              to="/jobs"
              className="inline-block mt-4 text-[#795478] font-semibold"
            >

              Find a job

            </Link>

          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full text-sm text-left">

              <thead className="bg-[#FFF8FA]">

                <tr>
                  <th className="p-4">Job</th>
                  <th className="p-4">Company</th>
                  <th className="p-4">Applied date</th>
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

                      {item.job_title}

                    </td>

                    <td className="p-4">

                      {item.company_name}

                    </td>

                    <td className="p-4 whitespace-nowrap">

                      {item.applied_at?.slice(0, 10)}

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
                              : "bg-[#E8DFF5] text-[#795478]"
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


      {/* QUICK ACTIONS */}

      <section className="grid md:grid-cols-2 gap-5">

        {[
          {
            path: "/candidate/profile",
            label: "Update profile",
            Icon: UserRound,
          },
          {
            path: "/candidate/resumes",
            label: "Manage resumes & skills",
            Icon: FileText,
          },
        ].map(({ path, label, Icon }) => (

          <Link
            key={path}
            to={path}
            className="pastel-card bg-white/75 backdrop-blur-xl border border-[#E8DFF5] rounded-2xl p-6 flex items-center gap-4"
          >

            <div className="bg-[#F4DCE5] rounded-xl p-3">

              <Icon
                size={23}
                className="text-[#795478]"
              />

            </div>

            <span className="flex-1 font-medium">

              {label}

            </span>

            <ArrowUpRight
              size={18}
              className="text-[#795478]"
            />

          </Link>

        ))}

      </section>

    </div>

  );
}