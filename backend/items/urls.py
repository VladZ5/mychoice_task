from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ItemViewSet, MovieViewSet

router = DefaultRouter()
router.register(r'items', ItemViewSet, basename='item')
router.register(r'movies', MovieViewSet, basename='movie') 

urlpatterns = [
    path('', include(router.urls)),
]