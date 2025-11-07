import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Items (People) endpoints
export const getItems = (params) => api.get('/items/', { params });
export const getItem = (id) => api.get(`/items/${id}/`);
export const createItem = (data) => api.post('/items/', data);
export const updateItem = (id, data) => api.patch(`/items/${id}/`, data);
export const deleteItem = (id) => api.delete(`/items/${id}/`);

// Movies endpoints
export const getMovies = (params) => api.get('/movies/', { params });
export const getMovie = (id) => api.get(`/movies/${id}/`);
export const createMovie = (data) => api.post('/movies/', data);
export const updateMovie = (id, data) => api.patch(`/movies/${id}/`, data);
export const deleteMovie = (id) => api.delete(`/movies/${id}/`);

// TMDB endpoints
export const searchTMDB = (query) => api.get('/movies/search_tmdb/', { params: { query } });
export const fetchTMDBDetails = (tmdbId) => api.get('/movies/fetch_tmdb_details/', { params: { tmdb_id: tmdbId } });
export const importFromTMDB = (data) => api.post('/movies/import_from_tmdb/', data);

export default api;