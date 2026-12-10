from django.db import models
from django.conf import settings

# Create your models here.
STATE_CHOICES = [
    ("new", "New"),
    ("learning", "Learning"),
    ("review", "Review"),
] #choices must be an interable 2-tuple

class Card(models.Model):
    front = models.TextField()
    back = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    deck = models.ForeignKey("Deck", on_delete=models.CASCADE, related_name="cards")

    ease = models.FloatField(default=2.5) # how easy it is overall, each review nudges it up or down
    streak = models.PositiveIntegerField(default=0) # on a certain review item, resets to 0 after each fail
    gap = models.PositiveIntegerField(default=0) 
    lapses = models.PositiveIntegerField(default=0) # the running count on the # of times this was failed, doesn't reset and is not streak-like
    state = models.CharField(max_length=10, choices=STATE_CHOICES, default="new") # whether the user is brand new at smth, still learning or the card is at review stage
    due_date = models.DateField(null=True, blank=True)

    def __str__(self):
        return self.front[:50]

class Deck(models.Model):
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="decks")
    name = models.CharField(max_length=100)
    created_at = models.DateTimeField(auto_now_add=True)


    def __str__(self):
        return self.name

class ReviewLog(models.Model):
    card = models.ForeignKey(Card, on_delete=models.CASCADE, related_name="reviews")
    grade = models.CharField(max_length=10)
    reviewed_at = models.DateTimeField(auto_now_add=True)
    old_interval = models.PositiveIntegerField()
    new_interval = models.PositiveIntegerField()
    old_ease = models.FloatField()
    new_ease = models.FloatField()

    def __str__(self):
        return f"{self.card_id} {self.grade}"