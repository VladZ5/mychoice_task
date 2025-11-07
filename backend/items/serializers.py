from rest_framework import serializers
from .models import Item, Movie, MovieCredit

class ItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = Item
        fields = ['id', 'name', 'group', 'aggregate_score', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']

class MovieSerializer(serializers.ModelSerializer):
    class Meta:
        model = Movie
        fields = ['id', 'title', 'year', 'your_rating', 'tmdb_id', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']