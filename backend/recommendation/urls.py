from django.urls import path
from .views import RecommendView

urlpatterns = [
    path('predict/', RecommendView.as_view()),
]