from django.db import transaction
from django.utils import timezone

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import NotFound

from .authentication import PortalJWTAuthentication
from .permissions import IsCandidate

from .models import JobOffers, Notifications

from .candidate_serializers import JobOfferSerializer


class OfferResponseView(APIView):

    authentication_classes = [
        PortalJWTAuthentication,
    ]

    permission_classes = [
        IsAuthenticated,
        IsCandidate,
    ]

    @transaction.atomic
    def patch(self, request, offer_id):

        decision = request.data.get("decision")

        if decision not in ("accept", "decline"):

            return Response(
                {"message": "Choose accept or decline."},
                status=400,
            )

        offer = JobOffers.objects.select_for_update().filter(
            offer_id=offer_id,
            application__seeker__user_id=request.user.user_id,
        ).first()

        if not offer:
            raise NotFound("Job offer not found.")

        if str(offer.offer_status).lower() != "pending":

            return Response(
                {"message": "This offer has already been processed."},
                status=400,
            )

        if (
            offer.offer_expiry_date
            and offer.offer_expiry_date < timezone.now().date()
        ):

            return Response(
                {"message": "This offer has expired."},
                status=400,
            )

        offer.offer_status = (
            "Accepted"
            if decision == "accept"
            else "Declined"
        )

        offer.save(update_fields=["offer_status"])

        if offer.recruiter_id:

            Notifications.objects.create(
                user_id=offer.recruiter.user_id,
                title="Job Offer Response",
                message=(
                    "The candidate has "
                    f"{offer.offer_status.lower()} "
                    "the job offer."
                ),
                notification_type="Offer",
                related_id=offer.application_id,
                is_read=False,
                created_at=timezone.now(),
            )

        return Response(
            JobOfferSerializer(offer).data
        )