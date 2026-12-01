from django.shortcuts import render
from rest_framework import viewsets, status
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import UserProfile, WeightLog, MealPlan
from .serializers import UserProfileSerializer, WeightLogSerializer, MealPlanSerializer

# Helper function to calculate BMR and Surplus Caloric Target
def calculate_weight_gain_targets(profile):
    # Harris-Benedict Formula (Mifflin-St Jeor)
    bmr = (10 * profile.current_weight_kg) + (6.25 * profile.height_cm) - (5 * profile.age) + 5
    
    activity_multipliers = {'sedentary': 1.2, 'moderate': 1.55, 'active': 1.725}
    tdee = bmr * activity_multipliers.get(profile.activity_level, 1.2)
    
    # Weight Gain Target = Maintenance + Surplus
    target_calories = tdee + profile.surplus_pace
    
    # Macro Split: 25% Protein, 50% Carbs, 25% Fat
    protein_g = (target_calories * 0.25) / 4
    carbs_g = (target_calories * 0.50) / 4
    fats_g = (target_calories * 0.25) / 9

    return {
        'target_calories': round(target_calories),
        'protein_g': round(protein_g),
        'carbs_g': round(carbs_g),
        'fats_g': round(fats_g)
    }

class UserProfileViewSet(viewsets.ModelViewSet):
    queryset = UserProfile.objects.all()
    serializer_class = UserProfileSerializer

class WeightLogViewSet(viewsets.ModelViewSet):
    queryset = WeightLog.objects.all()
    serializer_class = WeightLogSerializer

class MealPlanViewSet(viewsets.ModelViewSet):
    queryset = MealPlan.objects.all()
    serializer_class = MealPlanSerializer
# Create your views here.
