# Movie Cast & Crew Rating System

Hello! So, I took some liberty with the assignment and tried to use the given requirements to reate something practical that I'd find useful. I created a movie ratings logger that has a pretty neat feature. Every time a movie is logged with a rating, that rating is added to the writer, director, cinematographer and the 10 most important cast members working on the movie, and is being added to the average grade you have for each of these people. Thus, if you rate "The Departed" a 4.00 and "Shutter Island" a 5.00, both Martin Scorsese as a director and Leonardo Dicaprio as an actor will have a grade of 4.5 (assuming those are their only 2 rated movies). The individuals working on the movies are what I consider to be items from your requirements (the 4 types of jobs are each a different item category). There's no direct hierarchy between primary, secondary, tertiary and whatever four-ary is, but the constraints are respected. No 2 actors of the same name can be logged. Same goes for directors, writers and cinematographers. 

In regards to this having to be a single-page React app, I used the definition of single-page applications from this source: https://developer.mozilla.org/en-US/docs/Glossary/SPA. My index.html is loaded once. The content is updated dynamically. All navigation happens via the JS. No full page reloads.
## Features

### Core Functionality
- **CRUD Operations**: Complete Create, Read, Update, Delete functionality for items (people)
- **TMDB Integration**: Search and import movies with cast/crew data automatically
- **Automatic Score Aggregation**: People's scores are calculated based on all movies they've worked on
- **Smart Updates**: Timestamps track when people's scores last changed
- **Filtering & Search**: Search by name, filter by role, order by score or date
- **Validation**: Frontend and backend validation for data integrity

### Unique Features
- **Aggregate Scoring System**: Each person's score is the average of all movies they worked on that you've rated
- **Real-time Updates**: Adding, updating, or deleting a movie automatically recalculates affected people's scores
- **Multiple Roles Support**: Same person can appear in multiple roles (e.g., Christopher Nolan as both Director and Writer)
- **Unique Constraint**: No duplicate names within the same group (enforced at database level)

## Tech Stack

### Backend
- Django 5.2.7
- Django REST Framework
- django-cors-headers
- django-filter
- SQLite (development database)
- TMDB API integration

### Frontend
- React 18
- Vite
- Axios
- Modern CSS (no UI framework)

## Project Structure
```
vzorila_mychoice/
├── backend/                    # Django REST API
│   ├── movie_cast_and_crew/   # Django project settings
│   │   ├── settings.py        # Main configuration
│   │   ├── urls.py            # Root URL configuration
│   │   ├── wsgi.py
│   │   └── asgi.py
│   ├── items/                 # Main Django app
│   │   ├── models.py          # Item, Movie, MovieCredit models
│   │   ├── serializers.py     # DRF serializers
│   │   ├── views.py           # API endpoints and business logic
│   │   ├── urls.py            # App URL routing
│   │   └── migrations/        # Database migrations
│   ├── db.sqlite3             # SQLite database
│   ├── manage.py              # Django management script
│   └── requirements.txt       # Python dependencies
├── frontend/                   # React SPA
│   ├── src/
│   │   ├── components/        # React components
│   │   │   ├── ItemsList.jsx       # People browsing view
│   │   │   ├── MoviesList.jsx      # Rated movies view
│   │   │   ├── MovieSearch.jsx     # TMDB search & import
│   │   │   └── Requirements.jsx    # CRUD demonstration
│   │   ├── api.js             # Axios API client
│   │   ├── App.jsx            # Main app component
│   │   └── App.css            # Styles
│   ├── package.json           # npm dependencies
│   └── vite.config.js         # Vite configuration
└── README.md                   # This file
```

## Setup Instructions

### Prerequisites
- Python 3.8 or higher
- Node.js 16 or higher
- npm or yarn
- Git

### Backend Setup

1. **Navigate to backend directory**
```bash
   cd backend
```

2. **Create and activate virtual environment**
```bash
   # macOS/Linux
   python3 -m venv venv
   source venv/bin/activate
   
   # Windows
   python -m venv venv
   venv\Scripts\activate
```

3. **Install dependencies**
```bash
   pip install -r requirements.txt
```

4. **Configure TMDB API Key**
   
   Open `movie_cast_and_crew/settings.py` and update:
```python
   TMDB_API_KEY = 'your_api_key_here'
```
   
   Get a free API key at: https://www.themoviedb.org/settings/api
   This step is not necessary. My own key is hardcoded in the settings. I do know how horrible of an idea it usually is and I know to use .envs, but it's a free key so for the purpose of this task, it just makes it easier to keep the key fully visible.

5. **Run migrations**
```bash
   python manage.py migrate
```

6. **Start the development server**
```bash
   python manage.py runserver
```
   
   Backend will be available at `http://localhost:8000/`

### Frontend Setup

1. **Navigate to frontend directory** (in a new terminal)
```bash
   cd frontend
```

2. **Install dependencies**
```bash
   npm install
```

3. **Start the development server**
```bash
   npm run dev
```
   
   Frontend will be available at `http://localhost:5173/`

## API Endpoints

### Items (People)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/items/` | List all people |
| POST | `/items/` | Create a new person |
| GET | `/items/{id}/` | Get specific person details |
| PATCH | `/items/{id}/` | Update a person |
| DELETE | `/items/{id}/` | Delete a person |

**Query Parameters for GET /items/:**
- `search`: Search by name (e.g., `?search=Nolan`)
- `group`: Filter by role (e.g., `?group=Director`)
- `ordering`: Sort results (e.g., `?ordering=-aggregate_score`)

### Movies

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/movies/` | List all rated movies |
| POST | `/movies/` | Create a movie manually |
| GET | `/movies/{id}/` | Get specific movie |
| PATCH | `/movies/{id}/` | Update a movie |
| DELETE | `/movies/{id}/` | Delete a movie (recalculates scores) |

**Query Parameters for GET /movies/:**
- `search`: Search by title
- `year`: Filter by release year
- `ordering`: Sort results

### TMDB Integration

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/movies/search_tmdb/` | Search TMDB for movies |
| GET | `/movies/fetch_tmdb_details/` | Get full cast/crew for a movie |
| POST | `/movies/import_from_tmdb/` | Import movie with auto score calculation |

## Usage Examples

### Using the Web Interface

1. **Browse People**: View all cast and crew with their aggregate scores
2. **View Movies**: See all movies you've rated
3. **Add Movie**: 
   - Search TMDB for a movie
   - Select it to see cast/crew details
   - Enter your rating (0-5)
   - Import to automatically update everyone's scores
4. **Requirements Tab**: Demonstrates all CRUD operations explicitly

### Using the API Directly

**Search for a movie on TMDB:**
```bash
curl "http://localhost:8000/movies/search_tmdb/?query=inception"
```

**Fetch movie details:**
```bash
curl "http://localhost:8000/movies/fetch_tmdb_details/?tmdb_id=27205"
```

**Import a movie:**
```bash
curl -X POST http://localhost:8000/movies/import_from_tmdb/ \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Inception",
    "year": 2010,
    "tmdb_id": 27205,
    "your_rating": 5.0,
    "cast": ["Leonardo DiCaprio", "Tom Hardy"],
    "crew": {
      "Director": ["Christopher Nolan"],
      "Writer": ["Christopher Nolan"],
      "Cinematographer": ["Wally Pfister"]
    }
  }'
```

**List all people:**
```bash
curl "http://localhost:8000/items/"
```

**Filter directors only:**
```bash
curl "http://localhost:8000/items/?group=Director"
```

**Search by name:**
```bash
curl "http://localhost:8000/items/?search=Nolan"
```

**Get specific person:**
```bash
curl "http://localhost:8000/items/1/"
```

**Create a person manually:**
```bash
curl -X POST http://localhost:8000/items/ \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Person",
    "group": "Director",
    "aggregate_score": 0
  }'
```

**Update a person:**
```bash
curl -X PATCH http://localhost:8000/items/1/ \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Updated Name"
  }'
```

## Data Models

### Item (Person)
Represents a person who worked on movies.

| Field | Type | Description |
|-------|------|-------------|
| id | Integer | Primary key |
| name | String | Person's name |
| group | String | Role (Director/Writer/Cinematographer/Cast) |
| aggregate_score | Decimal | Average rating across all their movies (0.00-5.00) |
| created_at | DateTime | When first movie with this person was rated |
| updated_at | DateTime | When their score last changed |

**Constraints:**
- Unique together: (name, group) - Same person can't exist twice in same role
- At least 4 groups: Director, Writer, Cinematographer, Cast

### Movie
Represents a movie you've rated.

| Field | Type | Description |
|-------|------|-------------|
| id | Integer | Primary key |
| title | String | Movie title |
| year | Integer | Release year |
| your_rating | Decimal | Your rating (0.00-5.00) |
| tmdb_id | Integer | TMDB reference ID (optional) |
| created_at | DateTime | When movie was added |
| updated_at | DateTime | When movie was last modified |

**Constraints:**
- Unique together: (title, year)
- Rating validators: 0.0 ≤ your_rating ≤ 5.0

### MovieCredit
Junction table linking people to movies.

| Field | Type | Description |
|-------|------|-------------|
| id | Integer | Primary key |
| movie | ForeignKey | Reference to Movie |
| person | ForeignKey | Reference to Item (person) |

**Constraints:**
- Unique together: (movie, person)
- Cascade delete: Deleting a movie removes its credits

## Key Features Explained

### Aggregate Score Calculation

When you rate a movie, the system:
1. Creates or finds all people (cast/crew) in the database
2. Links them to the movie via MovieCredit
3. Recalculates each person's aggregate score as the average of ALL movies they've worked on
4. Updates the `updated_at` timestamp

**Example:**
- You rate Inception: 5.0
- Christopher Nolan (Director) gets score: 5.0
- You rate The Dark Knight: 4.5
- Christopher Nolan's score updates to: (5.0 + 4.5) / 2 = 4.75
- You rate Interstellar: 4.8
- Christopher Nolan's score updates to: (5.0 + 4.5 + 4.8) / 3 = 4.77

### Unique Constraints

The system enforces:
- **No duplicate people in same group**: Can't have two "Leonardo DiCaprio" actors
- **Same person in multiple groups**: "Christopher Nolan" can be both Director AND Writer
- **No duplicate movies**: Can't rate the same movie (title + year) twice

### CORS Configuration

The backend allows requests from:
- `http://localhost:3000` (Create React App)
- `http://localhost:5173` (Vite)

To add more origins, update `CORS_ALLOWED_ORIGINS` in `settings.py`.

## Development Notes

### Database
- Uses SQLite for development (file: `backend/db.sqlite3`)
- Migrations in `backend/items/migrations/`
- To reset database: delete `db.sqlite3` and run `python manage.py migrate`

### TMDB API
- Free tier: Thousands of requests per day
- Rate limits handled by backend

### Testing the Requirements
The "Requirements" tab in the UI explicitly demonstrates:
- **GET /items/**: Click "List All Items"
- **POST /items/**: Click "Create New Item"
- **GET /items/{id}/**: Click "View" button on any person
- **PATCH /items/{id}/**: Click "Edit" button on any person

## Future Enhancements

Possible additions:
- User authentication and personal accounts
- Movie posters from TMDB
- Advanced filtering (by year range, score range)
- Export data to CSV/JSON
- Charts and visualizations of your ratings
- Movie recommendations based on high-scoring people
- PostgreSQL for production deployment
- No tests were done. Addition of testing would be pertinent.

## Troubleshooting

**Backend won't start:**
- Ensure virtual environment is activated
- Check if port 8000 is available
- Verify all dependencies are installed: `pip install -r requirements.txt`

**Frontend won't start:**
- Check if port 5173 is available
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Ensure axios is installed: `npm install axios`

**CORS errors:**
- Verify backend is running on port 8000
- Check CORS_ALLOWED_ORIGINS in `settings.py`
- Ensure `corsheaders` middleware is properly configured

**TMDB search not working:**
- Verify API key is set in `settings.py`
- Check internet connection
- Confirm TMDB API is accessible

## License

MIT

## Author

Built as a coding assessment demonstrating full-stack development skills with Django REST Framework and React.