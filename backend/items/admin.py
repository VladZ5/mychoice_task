from django.contrib import admin
from .models import Item, Movie, MovieCredit

# Register models to appear in Django admin
@admin.register(Item)
class ItemAdmin(admin.ModelAdmin):
    list_display = ('name', 'group', 'aggregate_score', 'created_at', 'updated_at')
    list_filter = ('group',)
    search_fields = ('name',)

@admin.register(Movie)
class MovieAdmin(admin.ModelAdmin):
    list_display = ('title', 'year', 'your_rating', 'created_at', 'updated_at')
    search_fields = ('title',)
    list_filter = ('year',)

@admin.register(MovieCredit)
class MovieCreditAdmin(admin.ModelAdmin):
    list_display = ('person', 'movie')
    search_fields = ('person__name', 'movie__title')
