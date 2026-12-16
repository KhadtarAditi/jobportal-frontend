import fs from "node:fs";
import path from "node:path";

const dataDir = path.resolve("src/data");

fs.mkdirSync(dataDir, { recursive: true });

const date = "2026-12-15";
const timestamp = "2026-12-15 09:00:00";

const generate = (count, fn) =>
  Array.from({ length: count }, (_, i) => fn(i + 1));

const pick = (items, i) =>
  items[(i - 1) % items.length];

// 1. USERS

const users = generate(22, (i) => ({
  user_id: i,
  username: `demo_user_${i}`,
  email: `user${i}@example.com`,
  phone: null,
  role: i <= 15 ? "candidate" : "recruiter",
  profile_image: null,
  status: "active",
  created_at: timestamp,
}));

// 2. JOB SEEKERS

const firstNames = [
  "Aarav", "Anaya", "Vivaan", "Diya", "Arjun",
  "Isha", "Reyansh", "Meera", "Kabir", "Sara",
  "Rohan", "Tara", "Advik", "Myra", "Neel",
];

const job_seekers = generate(15, (i) => ({
  seeker_id: i,
  user_id: i,
  first_name: firstNames[i - 1],
  last_name: "Demo",
  date_of_birth: "2004-05-15",
  gender: null,
  address: pick(["Mumbai", "Pune", "Thane", "Navi Mumbai"], i),
  experience_years: (i - 1) % 4,
  qualification: pick(
    ["BE Computer Engineering", "BTech", "BSc IT", "MBA", "MCA"],
    i
  ),
}));

// 3. COMPANIES

const companyNames = [
  "Nexa Technologies",
  "BluePeak Analytics",
  "CloudBridge Systems",
  "PixelForge Studio",
  "GreenGrid Solutions",
  "DataSpring Labs",
  "BrightPath Consulting",
];

const industries = [
  "Information Technology",
  "Data Analytics",
  "Cloud Computing",
  "Design",
  "Cybersecurity",
  "Human Resources",
  "Consulting",
];

const cities = [
  "Mumbai",
  "Pune",
  "Navi Mumbai",
  "Mumbai",
  "Pune",
  "Thane",
  "Mumbai",
];

const companies = generate(7, (i) => ({
  company_id: i,
  company_name: companyNames[i - 1],
  email: `company${i}@example.com`,
  phone: null,
  website: null,
  industry: industries[i - 1],
  company_size: "51-200",
  address: cities[i - 1],
  company_description:
    `${companyNames[i - 1]} is a fictional company created for the JobPortal demonstration.`,
  created_at: timestamp,
}));

// 4. RECRUITERS

const recruiters = generate(7, (i) => ({
  recruiter_id: i,
  user_id: i + 15,
  company_id: i,
  first_name: `Recruiter ${i}`,
  last_name: "Demo",
  designation: "HR Manager",
  phone: null,
  email: `recruiter${i}@example.com`,
  experience_years: i + 2,
  linkedin_profile: null,
  hiring_specialization: industries[i - 1],
  created_at: timestamp,
}));

// 5. CATEGORIES

const categoryNames = [
  "Software Development",
  "Data Science",
  "Cloud Computing",
  "Design",
  "Cybersecurity",
  "Human Resources",
  "Business Management",
];

const categories = generate(7, (i) => ({
  category_id: i,
  category_name: categoryNames[i - 1],
  description: `Explore careers in ${categoryNames[i - 1]}.`,
  parent_category_id: null,
  category_image: null,
  status: "active",
  created_by: i + 15,
  created_at: timestamp,
  updated_at: timestamp,
}));

// 6. JOBS

const jobTitles = [
  "Java Developer",
  "Data Analyst",
  "Cloud Engineer",
  "UI Designer",
  "Security Analyst",
  "HR Associate",
  "Business Analyst",
  "Python Developer",
  "Data Scientist",
  "DevOps Engineer",
  "UX Researcher",
  "SOC Analyst",
  "HR Intern",
  "Product Analyst",
  "Frontend Developer",
  "Machine Learning Intern",
  "AWS Engineer",
  "Graphic Designer",
  "Network Engineer",
  "Talent Acquisition Executive",
  "Project Coordinator",
];

const salaries = [
  315000, 330000, 345000, 360000, 375000,
  390000, 405000, 450000, 650000, 600000,
  420000, 480000, 180000, 500000, 400000,
  240000, 700000, 300000, 450000, 380000,
  420000,
];

const jobs = generate(21, (i) => {
  const relatedId = ((i - 1) % 7) + 1;

  return {
    job_id: i,
    company_id: relatedId,
    recruiter_id: relatedId,
    category_id: relatedId,
    job_title: jobTitles[i - 1],
    job_description:
      `We are looking for a motivated ${jobTitles[i - 1]} with strong communication, problem-solving and teamwork skills.`,
    location: cities[relatedId - 1],
    salary: salaries[i - 1],
    job_type: jobTitles[i - 1].includes("Intern")
      ? "Internship"
      : "Full-time",
  };
});

// 7. RESUMES

const resumes = generate(15, (i) => ({
  resume_id: i,
  seeker_id: i,
  resume_title: `${firstNames[i - 1]} - Professional Resume`,
  file_path: null,
  summary: "Motivated candidate seeking career opportunities.",
  experience: "Academic and fictional project experience.",
  education: job_seekers[i - 1].qualification,
  is_default: true,
  uploaded_at: timestamp,
}));

// 8. CANDIDATE SKILLS

const skills = [
  "Java", "Python", "SQL", "React",
  "JavaScript", "HTML", "CSS", "Git",
  "Docker", "AWS", "Linux", "Excel",
  "Machine Learning", "Communication",
  "Project Management",
];

const candidate_skills = generate(30, (i) => ({
  skill_id: i,
  seeker_id: Math.ceil(i / 2),
  skill_name: skills[(i - 1) % skills.length],
  proficiency_level: pick(
    ["Beginner", "Intermediate", "Advanced"],
    i
  ),
  years_experience: (i - 1) % 3,
  certification: null,
  last_used: date,
  verified: false,
  created_at: timestamp,
}));

// 9. APPLICATIONS

const applications = generate(15, (i) => ({
  application_id: i,
  job_id: i,
  seeker_id: i,
  resume_id: i,
  cover_letter:
    "I am interested in this opportunity and would like to apply.",
  application_status: pick(
    ["Applied", "Shortlisted", "Under Review", "Rejected", "Selected"],
    i
  ),
  applied_at: timestamp,
  updated_at: timestamp,
  recruiter_notes: null,
}));

// 10. INTERVIEWS

const interviews = generate(10, (i) => ({
  interview_id: i,
  application_id: i,
  recruiter_id: ((i - 1) % 7) + 1,
  interview_date: "2026-12-20 11:00:00",
  interview_type: pick(["Technical", "HR", "Managerial"], i),
  interview_mode: pick(["Online", "Offline"], i),
  meeting_link: null,
  interview_status: "Scheduled",
  feedback: null,
}));

// 11. SAVED JOBS

const saved_jobs = generate(15, (i) => ({
  saved_job_id: i,
  seeker_id: i,
  job_id: ((i + 3) % 21) + 1,
  saved_at: timestamp,
  reminder_date: null,
  notes: "Interested in this opportunity.",
  is_active: true,
  created_at: timestamp,
  updated_at: timestamp,
}));

// 12. NOTIFICATIONS

const notifications = generate(15, (i) => ({
  notification_id: i,
  user_id: i,
  title: "Application Update",
  message: "Check your dashboard for your demo application status.",
  notification_type: "application",
  is_read: false,
  related_id: i,
  created_at: timestamp,
  read_at: null,
}));

// 13. ASSESSMENTS

const assessments = generate(15, (i) => ({
  assessment_id: i,
  job_id: i,
  assessment_title: `${jobTitles[i - 1]} Assessment`,
  description: "Demonstration of candidate skill evaluation.",
  assessment_type: pick(
    ["Technical", "Aptitude", "Communication"],
    i
  ),
  total_marks: 100,
  passing_marks: 60,
  duration_minutes: 45,
  created_at: timestamp,
}));

// 14. JOB OFFERS

const job_offers = generate(5, (i) => {
  const applicationId = i * 3;
  const job = jobs[applicationId - 1];

  return {
    offer_id: i,
    application_id: applicationId,
    company_id: job.company_id,
    recruiter_id: job.recruiter_id,
    offered_salary: job.salary,
    joining_date: "2027-01-15",
    offer_expiry_date: "2026-12-30",
    offer_status: "Pending",
    created_at: timestamp,
  };
});

// WRITE ALL JSON FILES

const datasets = {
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

let total = 0;

for (const [name, records] of Object.entries(datasets)) {
  const filePath = path.join(dataDir, `${name}.json`);

  fs.writeFileSync(
    filePath,
    JSON.stringify(records, null, 2) + "\n",
    "utf8"
  );

  total += records.length;

  console.log(`${name}.json: ${records.length} records`);
}

console.log("--------------------------------");
console.log(`Total files: ${Object.keys(datasets).length}`);
console.log(`Total records: ${total}`);
console.log("Mock dataset generated successfully!");