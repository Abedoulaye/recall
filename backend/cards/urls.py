from django.urls import path
from . import views

app_name = "cards"

urlpatterns = [
    path("decks/", views.deck_list_create, name="deck-list-create"),
    path("decks/<int:pk>/", views.deck_detail, name="deck-detail"),
    path("cards/", views.card_list_create, name="card-list-create"),
    path("cards/<int:pk>/review/", views.submit_review, name="card-review"),
    path("study/next/", views.next_card, name="next-card"),
]