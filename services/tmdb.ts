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

export const fetchTrending = async (language = 'en-US') => {
  const { data } = await tmdb.get('/trending/movie/day', { params: { language } });
  return data.results;
};

export const fetchPopular = async (language = 'en-US') => {
  const { data } = await tmdb.get('/movie/popular', { params: { language } });
  return data.results;
};

export const fetchTopRated = async (language = 'en-US') => {
  const { data } = await tmdb.get('/movie/top_rated', { params: { language } });
  return data.results;
};

export const fetchUpcoming = async (language = 'en-US') => {
  const { data } = await tmdb.get('/movie/upcoming', { params: { language } });
  return data.results;
};

export const fetchNowPlaying = async (language = 'en-US') => {
  const { data } = await tmdb.get('/movie/now_playing', { params: { language } });
  return data.results;
};

export const fetchMoviesByGenre = async (genreId: number, language = 'en-US') => {
  const { data } = await tmdb.get('/discover/movie', {
    params: { with_genres: genreId, language }
  });
  return data.results;
};

export const fetchMovieDetails = async (id: number | string, language = 'en-US') => {
  const { data } = await tmdb.get(`/movie/${id}`, {
    params: { append_to_response: 'videos,credits,similar', language }
  });
  return data;
};

export const searchMovies = async (query: string, language = 'en-US') => {
  const { data } = await tmdb.get('/search/movie', {
    params: { query, language }
  });
  return data.results;
};

export const getImageUrl = (path: string) => path ? `${IMAGE_ORIGINAL}${path}` : '';
export const getPosterUrl = (path: string) => path ? `${IMAGE_W500}${path}` : '';
export const getSmallPosterUrl = (path: string) => path ? `${IMAGE_W342}${path}` : '';

export default tmdb;
