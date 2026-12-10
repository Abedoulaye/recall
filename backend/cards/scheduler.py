from datetime import timedelta
from django.utils import timezone
from .models import ReviewLog


EASE_START = 2.5
EASE_MIN = 1.3
EASE_DELTA = {"easy": 0.15, "good": 0.0, "hard": -0.15, "failed": -0.20}

FIRST_GAP = {"easy": 3, "good": 1, "hard": 1, "failed": 0}

GROWTH = {"easy": 1.3, "good": 1.0, "hard": 0.6}

FUZZ = 0.05  


def apply_review(card, grade):
    """
    Mutates `card` according to `grade` and persists it.
    Also writes a ReviewLog entry.
    Grade is one of: "easy", "good", "hard", "failed".
    """
    today = timezone.localdate()
    old_gap, old_ease = card.gap, card.ease

    if grade == "failed":
        card.streak = 0
        card.lapses += 1
        card.gap = 0
        card.state = "learning"
        card.due_date = today

    else:
        card.streak += 1
        if card.state == "new":
            card.gap = FIRST_GAP[grade]
            card.state = "review" if card.gap > 1 else "learning"
        elif card.state == "learning":
            card.gap = FIRST_GAP[grade]
            card.state = "review"
        else:  # already in review
            card.gap = max(1, round(card.gap * card.ease * GROWTH[grade]))
            card.state = "review"
        card.due_date = today + timedelta(days=_fuzz(card.gap))

    card.ease = max(EASE_MIN, card.ease + EASE_DELTA[grade])
    card.save(update_fields=[
        "streak", "lapses", "gap", "state", "ease", "due_date",
    ])

    ReviewLog.objects.create(
        card=card,
        grade=grade,
        old_interval=old_gap,
        new_interval=card.gap,
        old_ease=old_ease,
        new_ease=card.ease,
    )


def _fuzz(days):
    """±5% jitter so cards added together don't stay synchronized forever."""
    import random
    if days <= 1:
        return days
    spread = max(1, round(days * FUZZ))
    return days + random.randint(-spread, spread)