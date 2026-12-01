from django.db import models
from django.contrib.auth.models import User

class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    age = models.IntegerField()
    height_cm = models.FloatField()
    current_weight_kg = models.FloatField()
    target_weight_kg = models.FloatField()
    activity_level = models.CharField(max_length=50, choices=[
        ('sedentary', 'Sedentary'),
        ('moderate', 'Moderate (3-4 days/week)'),
        ('active', 'Active (5-7 days/week)')
    ])
    surplus_pace = models.IntegerField(default=500) # e.g., +500 kcal for ~0.5kg gain/week

    def __str__(self):
        return f"{self.user.username}'s Profile"

class WeightLog(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    date = models.DateField(auto_now_add=True)
    weight_kg = models.FloatField()
    calories_consumed = models.IntegerField()

class MealPlan(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    title = models.CharField(max_length=100) # e.g., "High Protein Bulking Plan"
    target_calories = models.IntegerField()
    protein_g = models.IntegerField()
    carbs_g = models.IntegerField()
    fats_g = models.IntegerField()
    created_at = models.DateTimeField(auto_now_add=True)

# Create your models here.
