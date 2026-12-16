import users from "./users.json";
import job_seekers from "./job_seekers.json";
import companies from "./companies.json";
import recruiters from "./recruiters.json";
import categories from "./categories.json";
import jobs from "./jobs.json";
import resumes from "./resumes.json";
import candidate_skills from "./candidate_skills.json";
import applications from "./applications.json";
import interviews from "./interviews.json";
import saved_jobs from "./saved_jobs.json";
import notifications from "./notifications.json";
import assessments from "./assessments.json";
import job_offers from "./job_offers.json";

export const initialDatabase = {
  users,
  job_seekers,
  companies,
  recruiters,
  categories,
  jobs,
  resumes,
  candidate_skills,
  applications,
  interviews,
  saved_jobs,
  notifications,
  assessments,
  job_offers,
};

export const primaryKeys = {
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