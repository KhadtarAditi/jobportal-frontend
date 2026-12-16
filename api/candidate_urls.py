from rest_framework.routers import DefaultRouter

from .resume_uploads import ResumeUploadViewSet

from .candidate_views import (
    SkillViewSet,
    SavedJobViewSet,
    ApplicationViewSet,
    InterviewViewSet,
    AssessmentViewSet,
    JobOfferViewSet,
    NotificationViewSet,
)


router = DefaultRouter()

router.register(
    r"resumes",
    ResumeUploadViewSet,
    basename="candidate-resumes",
)

router.register(
    r"skills",
    SkillViewSet,
    basename="candidate-skills",
)

router.register(
    r"saved-jobs",
    SavedJobViewSet,
    basename="candidate-saved-jobs",
)

router.register(
    r"applications",
    ApplicationViewSet,
    basename="candidate-applications",
)

router.register(
    r"interviews",
    InterviewViewSet,
    basename="candidate-interviews",
)

router.register(
    r"assessments",
    AssessmentViewSet,
    basename="candidate-assessments",
)

router.register(
    r"job-offers",
    JobOfferViewSet,
    basename="candidate-job-offers",
)

router.register(
    r"notifications",
    NotificationViewSet,
    basename="candidate-notifications",
)

urlpatterns = router.urls