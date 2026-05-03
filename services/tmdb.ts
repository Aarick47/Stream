import axios from 'axios';

const API_KEY = '59c649bddf734e2e45500f11fce3f0ed'; 
const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_ORIGINAL = 'https://image.tmdb.org/t/p/original';
const IMAGE_W500 = 'https://image.tmdb.org/t/p/w500';
const IMAGE_W342 = 'https://image.tmdb.org/t/p/w342';

const tmdb = axios.create({
  baseURL: BASE_URL,
  params: {
    api_key: API_KEY,
  },
});

export const fetchTrending = async () => {
  const { data } = await tmdb.get('/trending/movie/day');
  return data.results;
};

export const fetchPopular = async () => {
  const { data } = await tmdb.get('/movie/popular');
  return data.results;
};

export const fetchTopRated = async () => {
  const { data } = await tmdb.get('/movie/top_rated');
  return data.results;
};

export const fetchUpcoming = async () => {
  const { data } = await tmdb.get('/movie/upcoming');
  return data.results;
};

export const fetchNowPlaying = async () => {
  const { data } = await tmdb.get('/movie/now_playing');
  return data.results;
};

export const fetchMoviesByGenre = async (genreId: number) => {
  const { data } = await tmdb.get('/discover/movie', {
    params: { with_genres: genreId }
  });
  return data.results;
};

export const fetchMovieDetails = async (id: number | string) => {
  const { data } = await tmdb.get(`/movie/${id}`, {
    params: { append_to_response: 'videos,credits,similar' }
  });
  return data;
};

export const searchMovies = async (query: string) => {
  const { data } = await tmdb.get('/search/movie', {
    params: { query }
  });
  return data.results;
};

export const getImageUrl = (path: string) => path ? `${IMAGE_ORIGINAL}${path}` : '';
export const getPosterUrl = (path: string) => path ? `${IMAGE_W500}${path}` : '';
export const getSmallPosterUrl = (path: string) => path ? `${IMAGE_W342}${path}` : '';

export default tmdb;
