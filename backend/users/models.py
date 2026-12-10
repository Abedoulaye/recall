from django.contrib.auth.models import AbstractUser
# Create your models here.
class User(AbstractUser):
    pass
    # has the same behavior of importing django.contrib.auth.models import User except we can add to it later
    # remember to add fields (timezone, daily limits, etc.)!