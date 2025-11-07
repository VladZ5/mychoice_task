from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator

class Item(models.Model):
    GROUP_CHOICES = [
        ('Director', 'Director'),
        ('Writer', 'Writer'),
        ('Cinematographer', 'Cinematographer'),
        ('Cast', 'Cast'),
    ]
    
    name = models.CharField(max_length=200)
    group = models.CharField(max_length=20, choices=GROUP_CHOICES)
    aggregate_score = models.DecimalField(max_digits=3, decimal_places=2, default=0.00, validators=[MinValueValidator(0.0), MaxValueValidator(5.0)])
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        unique_together = ['name', 'group']
    
    def __str__(self):
        return f"{self.name} ({self.group}) - {self.aggregate_score}"
    
class Movie(models.Model):
    title = models.CharField(max_length=300)
    year = models.IntegerField(null=True, blank=True)
    your_rating = models.DecimalField(max_digits=3, decimal_places=2, validators=[MinValueValidator(0.0), MaxValueValidator(5.0)]) 
    tmdb_id = models.IntegerField(unique=True, null=True, blank=True) 
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        unique_together = ['title', 'year']
    
    def __str__(self):
        return f"{self.title} ({self.year}) - {self.your_rating}/5"


class MovieCredit(models.Model):
    movie = models.ForeignKey(Movie, on_delete=models.CASCADE, related_name='credits')
    person = models.ForeignKey(Item, on_delete=models.CASCADE, related_name='movie_credits')
    
    class Meta:
        unique_together = ['movie', 'person']
    
    def __str__(self):
        return f"{self.person.name} in {self.movie.title}"