
import useAuth from "./useAuth";
import useJobs from "./useJobs";

export default function useInterviews() {
  const {
    candidate,
    recruiter,
    isCandidate,
    isRecruiter,
  } = useAuth();

  const { database, setDatabase } = useJobs();

  const recruiterJobIds = new Set(
    database.jobs
      .filter(
        (job) =>
          job.recruiter_id === recruiter?.recruiter_id
      )
      .map((job) => job.job_id)
  );

  const myApplications = database.applications.filter(
    (application) => {
      if (isCandidate && candidate) {
        return (
          application.seeker_id === candidate.seeker_id
        );
      }

      if (isRecruiter && recruiter) {
        return recruiterJobIds.has(application.job_id);
      }

      return false;
    }
  );

  const applicationIds = new Set(
    myApplications.map(
      (application) => application.application_id
    )
  );

  const myInterviews = database.interviews.filter(
    (interview) =>
      applicationIds.has(interview.application_id) &&
      (
        isCandidate ||
        (
          isRecruiter &&
          interview.recruiter_id === recruiter?.recruiter_id
        )
      )
  );

  const eligibleApplications = myApplications.filter(
    (application) =>
      isRecruiter &&
      ["Shortlisted", "Interview Scheduled"].includes(
        application.application_status
      ) &&
      !database.interviews.some(
        (interview) =>
          interview.application_id ===
            application.application_id &&
          interview.interview_status === "Scheduled"
      )
  );

  function validateInterview(form) {
    const date = new Date(form.interview_date);

    if (
      !form.interview_date ||
      Number.isNaN(date.getTime()) ||
      date.getTime() <= Date.now()
    ) {
      return "Select a valid future interview date and time.";
    }

    if (
      !["Technical", "HR", "Managerial"].includes(
        form.interview_type
      )
    ) {
      return "Select a valid interview type.";
    }

    if (
      !["Online", "Offline"].includes(
        form.interview_mode
      )
    ) {
      return "Select a valid interview mode.";
    }

    if (
      form.interview_mode === "Online" &&
      form.meeting_link?.trim()
    ) {
      try {
        const url = new URL(form.meeting_link.trim());

        if (!["https:", "http:"].includes(url.protocol)) {
          return "Enter a valid meeting URL.";
        }
      } catch {
        return "Enter a valid meeting URL.";
      }
    }

    return "";
  }

  function formatInterviewDate(value) {
    const date = value.replace("T", " ");

    return date.length === 16
      ? `${date}:00`
      : date;
  }

  function scheduleInterview(form) {
    if (!isRecruiter || !recruiter) {
      return {
        success: false,
        message: "Recruiter access required.",
      };
    }

    const applicationId = Number(form.application_id);

    const application = eligibleApplications.find(
      (item) => item.application_id === applicationId
    );

    if (!application) {
      return {
        success: false,
        message: "Select an eligible application.",
      };
    }

    const error = validateInterview(form);

    if (error) {
      return { success: false, message: error };
    }

    setDatabase((previous) => {
      const currentApplication =
        previous.applications.find(
          (item) =>
            item.application_id === applicationId
        );

      const ownedJob = previous.jobs.some(
        (job) =>
          job.job_id === currentApplication?.job_id &&
          job.recruiter_id === recruiter.recruiter_id
      );

      const duplicate = previous.interviews.some(
        (item) =>
          item.application_id === applicationId &&
          item.interview_status === "Scheduled"
      );

      if (
        !ownedJob ||
        duplicate ||
        !["Shortlisted", "Interview Scheduled"].includes(
          currentApplication?.application_status
        )
      ) {
        return previous;
      }

      const nextId =
        Math.max(
          0,
          ...previous.interviews.map(
            (item) => Number(item.interview_id)
          )
        ) + 1;

      return {
        ...previous,

        interviews: [
          ...previous.interviews,
          {
            interview_id: nextId,
            application_id: applicationId,
            recruiter_id: recruiter.recruiter_id,
            interview_date: formatInterviewDate(
              form.interview_date
            ),
            interview_type: form.interview_type,
            interview_mode: form.interview_mode,
            meeting_link:
              form.interview_mode === "Online"
                ? form.meeting_link.trim() || null
                : null,
            interview_status: "Scheduled",
            feedback: null,
          },
        ],

        applications: previous.applications.map(
          (item) =>
            item.application_id === applicationId
              ? {
                  ...item,
                  application_status: "Interview Scheduled",
                  updated_at: new Date()
                    .toISOString()
                    .slice(0, 19)
                    .replace("T", " "),
                }
              : item
        ),
      };
    });

    return {
      success: true,
      message: "Interview scheduled successfully.",
    };
  }

  function rescheduleInterview(interviewId, form) {
    const interview = myInterviews.find(
      (item) => item.interview_id === interviewId
    );

    if (
      !isRecruiter ||
      !interview ||
      interview.interview_status !== "Scheduled"
    ) {
      return {
        success: false,
        message: "This interview cannot be rescheduled.",
      };
    }

    const error = validateInterview(form);

    if (error) {
      return { success: false, message: error };
    }

    setDatabase((previous) => ({
      ...previous,

      interviews: previous.interviews.map((item) =>
        item.interview_id === interviewId &&
        item.recruiter_id === recruiter.recruiter_id &&
        item.interview_status === "Scheduled"
          ? {
              ...item,
              interview_date: formatInterviewDate(
                form.interview_date
              ),
              interview_type: form.interview_type,
              interview_mode: form.interview_mode,
              meeting_link:
                form.interview_mode === "Online"
                  ? form.meeting_link.trim() || null
                  : null,
            }
          : item
      ),
    }));

    return {
      success: true,
      message: "Interview rescheduled successfully.",
    };
  }

  function updateInterviewStatus(
    interviewId,
    status,
    feedback = ""
  ) {
    const interview = myInterviews.find(
      (item) => item.interview_id === interviewId
    );

    if (
      !isRecruiter ||
      !interview ||
      interview.interview_status !== "Scheduled"
    ) {
      return {
        success: false,
        message: "Invalid interview operation.",
      };
    }

    if (!["Completed", "Cancelled"].includes(status)) {
      return {
        success: false,
        message: "Invalid interview status.",
      };
    }

    if (
      status === "Completed" &&
      new Date(
        interview.interview_date.replace(" ", "T")
      ).getTime() > Date.now()
    ) {
      return {
        success: false,
        message: "A future interview cannot be completed yet.",
      };
    }

    if (feedback.trim().length > 2000) {
      return {
        success: false,
        message: "Feedback cannot exceed 2000 characters.",
      };
    }

    setDatabase((previous) => {
      const updatedInterviews = previous.interviews.map(
        (item) =>
          item.interview_id === interviewId &&
          item.recruiter_id === recruiter.recruiter_id &&
          item.interview_status === "Scheduled"
            ? {
                ...item,
                interview_status: status,
                feedback: feedback.trim() || null,
              }
            : item
      );

      const anotherScheduledInterview =
        updatedInterviews.some(
          (item) =>
            item.application_id === interview.application_id &&
            item.interview_status === "Scheduled"
        );

      return {
        ...previous,
        interviews: updatedInterviews,

        applications: previous.applications.map(
          (item) =>
            status === "Cancelled" &&
            !anotherScheduledInterview &&
            item.application_id === interview.application_id &&
            item.application_status === "Interview Scheduled"
              ? {
                  ...item,
                  application_status: "Shortlisted",
                  updated_at: new Date()
                    .toISOString()
                    .slice(0, 19)
                    .replace("T", " "),
                }
              : item
        ),
      };
    });

    return {
      success: true,
      message: `Interview ${status.toLowerCase()} successfully.`,
    };
  }

  return {
    myInterviews,
    eligibleApplications,
    scheduleInterview,
    rescheduleInterview,
    updateInterviewStatus,
  };
}
