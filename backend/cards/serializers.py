from rest_framework import serializers
from .models import Deck, Card

class DeckSerializer(serializers.ModelSerializer):
    card_count = serializers.IntegerField(source="cards.count", read_only=True)
    class Meta:
        model = Deck
        fields = ["id", "name", "card_count", "created_at"]
        read_only_fields = ["id", "created_at"]

class CardSerializer(serializers.ModelSerializer):
    class Meta:
        model = Card
        fields = [
            "id", "front", "back", "deck", "created_at",
            "ease", "streak", "gap", "lapses", "state", "due_date",
        ]
        read_only_fields = [
            "id", "created_at",
            "ease", "streak", "gap", "lapses", "state", "due_date",
        ]

    def validate_deck(self, deck):
        user = self.context["request"].user
        if deck.owner_id != user.id:
            raise serializers.ValidationError("That isn't your deck")
        return deck
    
class ReviewSerializer(serializers.Serializer):
    grade = serializers.ChoiceField(choices=["easy", "good", "hard", "failed"])