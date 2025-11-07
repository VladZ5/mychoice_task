from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.filters import SearchFilter, OrderingFilter
from django_filters.rest_framework import DjangoFilterBackend
from django.db import transaction, IntegrityError
from django.db.models import Avg
from .models import Item, Movie, MovieCredit
from .serializers import ItemSerializer, MovieSerializer
import requests
from django.conf import settings
from django.core.exceptions import ObjectDoesNotExist

class ItemViewSet(viewsets.ModelViewSet):
  queryset = Item.objects.all()
  serializer_class = ItemSerializer
  filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
  filterset_fields = ['group']
  search_fields = ['name']
  ordering_fields = ['name', 'aggregate_score', 'created_at', 'updated_at']
  ordering = ['-aggregate_score']
  
  def create(self, request, *args, **kwargs):
    serializer = self.get_serializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    try:
      self.perform_create(serializer)
    except IntegrityError as e:
      return Response(
        {"error": "Item with this name already exists in this group"},
        status=status.HTTP_400_BAD_REQUEST
      )
    headers = self.get_success_headers(serializer.data)
    return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)


class MovieViewSet(viewsets.ModelViewSet):
  queryset = Movie.objects.all()
  serializer_class = MovieSerializer
  filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
  filterset_fields = ['year']
  search_fields = ['title']
  ordering_fields = ['title', 'year', 'your_rating', 'created_at']
  ordering = ['-created_at']
  
  @action(detail=False, methods=['post'])
  def import_from_tmdb(self, request):
    try:
      with transaction.atomic():
        title = request.data.get('title')
        year = request.data.get('year')
        your_rating = request.data.get('your_rating')
        tmdb_id = request.data.get('tmdb_id')
        cast_list = request.data.get('cast', [])
        crew_dict = request.data.get('crew', {})
        
        if not all([title, your_rating]):
          return Response(
            {"error": "title and your_rating are required"},
            status=status.HTTP_400_BAD_REQUEST
          )

        try:
          rating_float = float(your_rating)
          if rating_float < 0 or rating_float > 5:
            return Response(
              {"error": "your_rating must be between 0 and 5"},
              status=status.HTTP_400_BAD_REQUEST
            )
        except (ValueError, TypeError):
          return Response(
            {"error": "your_rating must be a valid number"},
            status=status.HTTP_400_BAD_REQUEST
          )
        
        try:
          movie, created = Movie.objects.update_or_create(
            title=title,
            year=year,
            defaults={
              'your_rating': your_rating,
              'tmdb_id': tmdb_id
            }
          )
        except IntegrityError:
          return Response(
            {"error": "A movie with this title and year already exists"},
            status=status.HTTP_400_BAD_REQUEST
          )
        
        affected_people = set()
        
        if not created:
          old_credits = MovieCredit.objects.filter(movie=movie)
          for credit in old_credits:
            affected_people.add(credit.person.id)
          old_credits.delete()
        
        for actor_name in cast_list:
          person, _ = Item.objects.get_or_create(
            name=actor_name,
            group='Cast'
          )
          MovieCredit.objects.create(movie=movie, person=person)
          affected_people.add(person.id)
        
        for role, names in crew_dict.items():
          if role not in ['Director', 'Writer', 'Cinematographer']:
            continue
          for person_name in names:
            person, _ = Item.objects.get_or_create(
              name=person_name,
              group=role
            )
            MovieCredit.objects.create(movie=movie, person=person)
            affected_people.add(person.id)
        
        for person_id in affected_people:
          person = Item.objects.get(id=person_id)
          movie_credits = MovieCredit.objects.filter(person=person)
          movie_ids = movie_credits.values_list('movie_id', flat=True)
          movies = Movie.objects.filter(id__in=movie_ids)
          avg_rating = movies.aggregate(Avg('your_rating'))['your_rating__avg']
          person.aggregate_score = round(avg_rating, 2) if avg_rating is not None else 0.00
          person.save()
        
        return Response({
          "message": "Movie imported successfully",
          "movie": MovieSerializer(movie).data,
          "people_updated": len(affected_people)
        }, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)
    
    except Exception as e:
      return Response(
        {"error": f"Server error: {str(e)}"},
        status=status.HTTP_500_INTERNAL_SERVER_ERROR
      )
  
  @action(detail=False, methods=['get'])
  def search_tmdb(self, request):
    query = request.query_params.get('query', '')
    if not query:
      return Response(
        {"error": "query parameter is required"},
        status=status.HTTP_400_BAD_REQUEST
      )
    try:
      url = f"{settings.TMDB_BASE_URL}/search/movie"
      params = {'api_key': settings.TMDB_API_KEY, 'query': query}
      response = requests.get(url, params=params)
      response.raise_for_status()
      data = response.json()
      results = []
      for movie in data.get('results', [])[:10]:
        results.append({
          'tmdb_id': movie.get('id'),
          'title': movie.get('title'),
          'year': movie.get('release_date', '')[:4] if movie.get('release_date') else None,
          'overview': movie.get('overview'),
          'poster_path': movie.get('poster_path')
        })
      return Response({'results': results, 'total_results': data.get('total_results', 0)})
    except requests.RequestException as e:
      return Response(
        {"error": f"TMDB API error: {str(e)}"},
        status=status.HTTP_500_INTERNAL_SERVER_ERROR
      )
  
  @action(detail=False, methods=['get'])
  def fetch_tmdb_details(self, request):
    tmdb_id = request.query_params.get('tmdb_id', '')
    if not tmdb_id:
      return Response(
        {"error": "tmdb_id parameter is required"},
        status=status.HTTP_400_BAD_REQUEST
      )
    try:
      movie_url = f"{settings.TMDB_BASE_URL}/movie/{tmdb_id}"
      movie_response = requests.get(movie_url, params={'api_key': settings.TMDB_API_KEY})
      movie_response.raise_for_status()
      movie_data = movie_response.json()
      
      credits_url = f"{settings.TMDB_BASE_URL}/movie/{tmdb_id}/credits"
      credits_response = requests.get(credits_url, params={'api_key': settings.TMDB_API_KEY})
      credits_response.raise_for_status()
      credits_data = credits_response.json()
      
      cast_list = [actor['name'] for actor in credits_data.get('cast', [])[:10]]
      crew_dict = {'Director': [], 'Writer': [], 'Cinematographer': []}
      
      for crew_member in credits_data.get('crew', []):
        job = crew_member.get('job')
        name = crew_member.get('name')
        if job == 'Director':
          crew_dict['Director'].append(name)
        elif job in ['Screenplay', 'Writer', 'Story'] and name not in crew_dict['Writer']:
          crew_dict['Writer'].append(name)
        elif job == 'Director of Photography':
          crew_dict['Cinematographer'].append(name)
      
      result = {
        'title': movie_data.get('title'),
        'year': int(movie_data.get('release_date', '0000')[:4]) if movie_data.get('release_date') else None,
        'tmdb_id': int(tmdb_id),
        'cast': cast_list,
        'crew': crew_dict,
        'overview': movie_data.get('overview'),
        'poster_path': movie_data.get('poster_path')
      }
      return Response(result)
    
    except requests.RequestException as e:
      return Response(
        {"error": f"TMDB API error: {str(e)}"},
        status=status.HTTP_500_INTERNAL_SERVER_ERROR
      )
  
  def destroy(self, request, *args, **kwargs):
    try:
      movie = self.get_object()
      affected_people_ids = list(
        MovieCredit.objects.filter(movie=movie).values_list('person_id', flat=True)
      )
      movie.delete()
      for person_id in affected_people_ids:
        try:
          person = Item.objects.get(id=person_id)
          movie_credits = MovieCredit.objects.filter(person=person)
          movies = Movie.objects.filter(id__in=movie_credits.values_list('movie_id', flat=True))
          person.aggregate_score = round(movies.aggregate(Avg('your_rating'))['your_rating__avg'], 2) if movies.exists() else 0.00
          person.save()
        except Item.DoesNotExist:
          continue
      return Response(
        {"message": f"Movie deleted. {len(affected_people_ids)} people updated."},
        status=status.HTTP_200_OK
      )
    except ObjectDoesNotExist:
      return Response(
        {"error": "Movie not found"},
        status=status.HTTP_404_NOT_FOUND
      )
    except Exception as e:
      return Response(
        {"error": f"Server error: {str(e)}"},
        status=status.HTTP_500_INTERNAL_SERVER_ERROR
      )
