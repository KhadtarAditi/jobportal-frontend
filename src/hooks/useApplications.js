import useAuth from "./useAuth";
import useJobs from "./useJobs";

import useApiResource, {
  asList,
} from "./useApiResource";

import { apiRequest } from "../api/client";


export default function useApplications() {
  const {
    currentUser,
    candidate,
    isCandidate,
  } = useAuth();

  const { refreshDatabase } = useJobs();

  const applicationsResource = useApiResource(
    isCandidate
      ? "/candidate/applications/"
      : null,
    true,
    currentUser?.user_id
  );

  const resumesResource = useApiResource(
    isCandidate
      ? "/candidate/resumes/"
      : null,
    true,
    currentUser?.user_id
  );

  const myApplications = asList(
    applicationsResource.data
  );

  const myResumes = asList(
    resumesResource.data
  );


  function hasApplied(jobId) {
    return myApplications.some(
      (item) =>
        Number(item.job_id) === Number(jobId)
    );
  }


  function getApplication(jobId) {
    return myApplications.find(
      (item) =>
        Number(item.job_id) === Number(jobId)
    );
  }


  async function applyForJob(
    jobId,
    resumeId,
    coverLetter
  ) {
    if (!isCandidate || !candidate) {

      return {
        success: false,
        message: "Please sign in as a candidate.",
      };
    }

    if (hasApplied(jobId)) {

      return {
        success: false,
        message: "You have already applied for this job.",
      };
    }

    const validResume = myResumes.some(
      (item) =>
        Number(item.resume_id) === Number(resumeId)
    );

    if (!validResume) {

      return {
        success: false,
        message: "Please select a valid resume.",
      };
    }

    try {

      const application = await apiRequest(
        "/candidate/applications/",
        {
          method: "POST",

          body: {
            job_id: Number(jobId),

            resume_id: Number(resumeId),

            cover_letter: String(
              coverLetter || ""
            ).trim(),
          },
        }
      );

      applicationsResource.refresh();

      refreshDatabase();

      return {
        success: true,
        message: "Application submitted successfully.",
        application,
      };

    } catch (error) {

      return {
        success: false,
        message: error.message,
      };
    }
  }


  return {
    myApplications,
    myResumes,
    hasApplied,
    getApplication,
    applyForJob,

    loading:
      applicationsResource.loading ||
      resumesResource.loading,

    error:
      applicationsResource.error ||
      resumesResource.error,
  };
}