import { JobContext } from "./jobContext";

import useAuth from "../hooks/useAuth";

import useApiResource, {
  asList,
} from "../hooks/useApiResource";


const primaryKeys = {
  users: "user_id",
  job_seekers: "seeker_id",
  companies: "company_id",
  recruiters: "recruiter_id",
  categories: "category_id",
  jobs: "job_id",
  resumes: "resume_id",
  candidate_skills: "skill_id",
  applications: "application_id",
  interviews: "interview_id",
  saved_jobs: "saved_job_id",
  notifications: "notification_id",
  assessments: "assessment_id",
  job_offers: "offer_id",
};


function legacyMutationBlocked() {
  throw new Error(
    "This operation must use the backend API."
  );
}


export default function JobProvider({ children }) {
  const {
    currentUser,
    candidate,
    recruiter,
    isCandidate,
    isRecruiter,
  } = useAuth();

  const scope = currentUser?.user_id;

  const prefix = isCandidate
    ? "/candidate"
    : isRecruiter
      ? "/recruiter"
      : null;


  // LIVE PUBLIC DATA

  const jobs = useApiResource(
    "/jobs/",
    false
  );

  const companies = useApiResource(
    "/companies/",
    false
  );

  const categories = useApiResource(
    "/categories/",
    false
  );


  // PROTECTED DATA

  const applications = useApiResource(
    prefix
      ? `${prefix}/applications/`
      : null,
    true,
    scope
  );

  const interviews = useApiResource(
    prefix
      ? `${prefix}/interviews/`
      : null,
    true,
    scope
  );

  const assessments = useApiResource(
    prefix
      ? `${prefix}/assessments/`
      : null,
    true,
    scope
  );

  const offers = useApiResource(
    prefix
      ? `${prefix}/job-offers/`
      : null,
    true,
    scope
  );

  const notifications = useApiResource(
    prefix
      ? `${prefix}/notifications/`
      : null,
    true,
    scope
  );

  const resumes = useApiResource(
    isCandidate
      ? "/candidate/resumes/"
      : null,
    true,
    scope
  );

  const skills = useApiResource(
    isCandidate
      ? "/candidate/skills/"
      : null,
    true,
    scope
  );

  const savedJobs = useApiResource(
    isCandidate
      ? "/candidate/saved-jobs/"
      : null,
    true,
    scope
  );


  // APPLICATION DATA

  const applicationRecords = prefix
    ? asList(applications.data)
    : [];


  // RESTRICTED APPLICANT PROFILES

  const applicantProfiles = isRecruiter
    ? Array.from(
        new Map(
          applicationRecords.map((item) => [
            item.seeker_id,
            {
              seeker_id: item.seeker_id,
              first_name: item.first_name,
              last_name: item.last_name,
              qualification: item.qualification,
            },
          ])
        ).values()
      )
    : [];


  // LIVE DATABASE VIEW

  const database = {
    users: currentUser ? [currentUser] : [],

    job_seekers: isCandidate
      ? candidate
        ? [candidate]
        : []
      : applicantProfiles,

    companies: asList(companies.data),

    recruiters: recruiter ? [recruiter] : [],

    categories: asList(categories.data),

    jobs: asList(jobs.data),

    resumes: isCandidate
      ? asList(resumes.data)
      : [],

    candidate_skills: isCandidate
      ? asList(skills.data)
      : [],

    applications: applicationRecords,

    interviews: prefix
      ? asList(interviews.data)
      : [],

    saved_jobs: isCandidate
      ? asList(savedJobs.data)
      : [],

    notifications: prefix
      ? asList(notifications.data)
      : [],

    assessments: prefix
      ? asList(assessments.data)
      : [],

    job_offers: prefix
      ? asList(offers.data)
      : [],
  };


  // READ HELPERS

  function getRecords(table) {
    return database[table] || [];
  }

  function getRecordById(table, id) {
    const primaryKey = primaryKeys[table];

    if (!primaryKey || id == null) {
      return undefined;
    }

    return database[table]?.find(
      (record) =>
        Number(record[primaryKey]) === Number(id)
    );
  }


  // REFRESH FROM MYSQL

  function refreshDatabase() {
    jobs.refresh();
    companies.refresh();
    categories.refresh();
    applications.refresh();
    interviews.refresh();
    assessments.refresh();
    offers.refresh();
    notifications.refresh();
    resumes.refresh();
    skills.refresh();
    savedJobs.refresh();
  }


  const value = {
    database,
    getRecords,
    getRecordById,

    loading:
      jobs.loading ||
      companies.loading ||
      categories.loading,

    error:
      jobs.error ||
      companies.error ||
      categories.error,

    refreshDatabase,

    resetDatabase: refreshDatabase,

    setDatabase: legacyMutationBlocked,
    addRecord: legacyMutationBlocked,
    updateRecord: legacyMutationBlocked,
    deleteRecord: legacyMutationBlocked,
  };

  return (

    <JobContext.Provider value={value}>
      {children}
    </JobContext.Provider>

  );
}