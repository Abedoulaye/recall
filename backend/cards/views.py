# from django.shortcuts import render

# Create your views here.
from django.utils import timezone
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import Deck, Card
from .serializers import DeckSerializer, CardSerializer, ReviewSerializer
from .scheduler import apply_review


@api_view(["GET", "POST"])
def deck_list_create(request):
    if request.method == "GET":
        decks = Deck.objects.filter(owner=request.user)
        return Response(DeckSerializer(decks, many=True).data)

    serializer = DeckSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=400)
    serializer.save(owner=request.user)
    return Response(serializer.data, status=201)


@api_view(["DELETE"])
def deck_detail(request, pk):
    try:
        deck = Deck.objects.get(pk=pk, owner=request.user)
    except Deck.DoesNotExist:
        return Response(status=404)
    deck.delete()
    return Response(status=204)


@api_view(["GET", "POST"])
def card_list_create(request):
    if request.method == "GET":
        qs = Card.objects.filter(owner=request.user)
        deck_id = request.query_params.get("deck")
        if deck_id:
            qs = qs.filter(deck_id=deck_id)
        return Response(CardSerializer(qs, many=True).data)

    serializer = CardSerializer(data=request.data, context={"request": request})
    if not serializer.is_valid():
        return Response(serializer.errors, status=400)
    serializer.save(owner=request.user)
    return Response(serializer.data, status=201)


@api_view(["GET"])
def next_card(request):
    today = timezone.localdate()

    due_qs = Card.objects.filter(
        owner=request.user,
        state__in=["learning", "review"],
        due_date__lte=today,
    ).order_by("due_date", "id")

    new_qs = Card.objects.filter(
        owner=request.user,
        state="new",
    ).order_by("id")

    card = due_qs.first() or new_qs.first()

    return Response({
        "card": CardSerializer(card).data if card else None,
        "remaining_due": due_qs.count(),
        "remaining_new": new_qs.count(),
    })


@api_view(["POST"])
def submit_review(request, pk):
    try:
        card = Card.objects.get(pk=pk, owner=request.user)
    except Card.DoesNotExist:
        return Response(status=404)

    serializer = ReviewSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=400)

    apply_review(card, serializer.validated_data["grade"])
    return Response(CardSerializer(card).data)