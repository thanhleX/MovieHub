import {
  CloudflareUploadInitDto,
  CreateCloudflareUploadInput,
  CreateEpisodeInput,
  CreateFranchiseInput,
  CreateGenreInput,
  CreateMovieInput,
  CreateSeasonInput,
  CreateVideoSourceInput,
  EpisodeDetailDto,
  EpisodeSummaryDto,
  FranchiseDetailDto,
  FranchiseSummaryDto,
  GenreDto,
  ImportTmdbMovieInput,
  MovieDetailDto,
  MovieFilterQueryInput,
  MovieSummaryDto,
  PaginationMeta,
  TmdbSearchResultDto,
  UpdateFranchiseInput,
  UpdateGenreInput,
  UpdateMovieInput,
  VideoSourceDto,
} from '@moviehub/shared';
import { apiClient } from '@/lib/api-client';

export const movieKeys = {
  all: ['movies'] as const,
  lists: () => [...movieKeys.all, 'list'] as const,
  list: (filters: Partial<MovieFilterQueryInput>) => [...movieKeys.lists(), filters] as const,
  featured: (limit = 6) => [...movieKeys.all, 'featured', limit] as const,
  details: () => [...movieKeys.all, 'detail'] as const,
  detail: (slug: string) => [...movieKeys.details(), slug] as const,
  episode: (movieSlug: string, episodeSlug: string) =>
    [...movieKeys.details(), movieSlug, 'episodes', episodeSlug] as const,
  adminLists: () => [...movieKeys.all, 'admin-list'] as const,
  adminList: (filters: Partial<MovieFilterQueryInput>) =>
    [...movieKeys.adminLists(), filters] as const,
  adminDetail: (id: string) => [...movieKeys.all, 'admin-detail', id] as const,
};

export const genreKeys = {
  all: ['genres'] as const,
  list: () => [...genreKeys.all, 'list'] as const,
};

export const franchiseKeys = {
  all: ['franchises'] as const,
  lists: () => [...franchiseKeys.all, 'list'] as const,
  list: (params?: { page?: number; limit?: number; search?: string }) =>
    [...franchiseKeys.lists(), params ?? {}] as const,
  detail: (slug: string) => [...franchiseKeys.all, 'detail', slug] as const,
};

export const videoSourceKeys = {
  all: ['video-sources'] as const,
  adminByEpisode: (episodeId: string) => [...videoSourceKeys.all, 'admin', episodeId] as const,
};

export const tmdbKeys = {
  search: (query: string, type?: 'movie' | 'tv') => ['tmdb', 'search', query, type ?? 'all'] as const,
};

function buildQueryString(params: Record<string, unknown>): string {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      sp.set(key, String(value));
    }
  });
  const qs = sp.toString();
  return qs ? `?${qs}` : '';
}

export const moviesApi = {
  getMovies: async (filters: Partial<MovieFilterQueryInput> = {}) => {
    const res = await apiClient.get<MovieSummaryDto[], PaginationMeta>(
      `/movies${buildQueryString(filters)}`,
    );
    return { items: res.data, meta: res.meta! };
  },
  getFeatured: async (limit = 6) => {
    const res = await apiClient.get<MovieSummaryDto[]>(`/movies/featured?limit=${limit}`);
    return res.data;
  },
  getMovieBySlug: async (slug: string) => {
    const res = await apiClient.get<MovieDetailDto>(`/movies/${slug}`);
    return res.data;
  },
  getEpisodeBySlugs: async (movieSlug: string, episodeSlug: string) => {
    const res = await apiClient.get<EpisodeDetailDto>(
      `/movies/${movieSlug}/episodes/${episodeSlug}`,
    );
    return res.data;
  },
  getGenres: async () => {
    const res = await apiClient.get<GenreDto[]>('/genres');
    return res.data;
  },
  getFranchises: async (params: { page?: number; limit?: number; search?: string } = {}) => {
    const res = await apiClient.get<FranchiseSummaryDto[], PaginationMeta>(
      `/franchises${buildQueryString(params)}`,
    );
    return { items: res.data, meta: res.meta! };
  },
  getFranchiseBySlug: async (slug: string) => {
    const res = await apiClient.get<FranchiseDetailDto>(`/franchises/${slug}`);
    return res.data;
  },

  // Admin endpoints
  getAdminMovies: async (filters: Partial<MovieFilterQueryInput> = {}) => {
    const res = await apiClient.get<MovieSummaryDto[], PaginationMeta>(
      `/admin/movies${buildQueryString(filters)}`,
    );
    return { items: res.data, meta: res.meta! };
  },
  getAdminMovieById: async (id: string) => {
    const res = await apiClient.get<MovieDetailDto>(`/admin/movies/${id}`);
    return res.data;
  },
  createMovie: async (input: CreateMovieInput) => {
    const res = await apiClient.post<MovieDetailDto>('/admin/movies', cleanEmptyStrings(input));
    return res.data;
  },
  updateMovie: async (id: string, input: UpdateMovieInput) => {
    const res = await apiClient.patch<MovieDetailDto>(
      `/admin/movies/${id}`,
      cleanEmptyStrings(input),
    );
    return res.data;
  },
  deleteMovie: async (id: string) => {
    const res = await apiClient.delete<{ deleted: boolean }>(`/admin/movies/${id}`);
    return res.data;
  },

  createGenre: async (input: CreateGenreInput) => {
    const res = await apiClient.post<GenreDto>('/admin/genres', cleanEmptyStrings(input));
    return res.data;
  },
  updateGenre: async (id: string, input: UpdateGenreInput) => {
    const res = await apiClient.patch<GenreDto>(`/admin/genres/${id}`, cleanEmptyStrings(input));
    return res.data;
  },
  deleteGenre: async (id: string) => {
    const res = await apiClient.delete<{ deleted: boolean }>(`/admin/genres/${id}`);
    return res.data;
  },

  createFranchise: async (input: CreateFranchiseInput) => {
    const res = await apiClient.post<FranchiseSummaryDto>(
      '/admin/franchises',
      cleanEmptyStrings(input),
    );
    return res.data;
  },
  updateFranchise: async (id: string, input: UpdateFranchiseInput) => {
    const res = await apiClient.patch<FranchiseSummaryDto>(
      `/admin/franchises/${id}`,
      cleanEmptyStrings(input),
    );
    return res.data;
  },
  deleteFranchise: async (id: string) => {
    const res = await apiClient.delete<{ deleted: boolean }>(`/admin/franchises/${id}`);
    return res.data;
  },

  createSeason: async (movieId: string, input: CreateSeasonInput) => {
    const res = await apiClient.post(`/admin/movies/${movieId}/seasons`, cleanEmptyStrings(input));
    return res.data;
  },
  deleteSeason: async (id: string) => {
    const res = await apiClient.delete<{ deleted: boolean }>(`/admin/seasons/${id}`);
    return res.data;
  },

  createEpisode: async (movieId: string, input: CreateEpisodeInput) => {
    const res = await apiClient.post<EpisodeSummaryDto>(
      `/admin/movies/${movieId}/episodes`,
      cleanEmptyStrings(input),
    );
    return res.data;
  },
  deleteEpisode: async (id: string) => {
    const res = await apiClient.delete<{ deleted: boolean }>(`/admin/episodes/${id}`);
    return res.data;
  },

  searchTmdb: async (query: string, type?: 'movie' | 'tv') => {
    const res = await apiClient.get<TmdbSearchResultDto[]>(
      `/admin/movies/tmdb/search${buildQueryString({ query, type })}`,
    );
    return res.data;
  },
  importFromTmdb: async (input: ImportTmdbMovieInput) => {
    const res = await apiClient.post<MovieDetailDto>(
      '/admin/movies/import-tmdb',
      cleanEmptyStrings(input),
    );
    return res.data;
  },

  getAdminEpisodeSources: async (episodeId: string) => {
    const res = await apiClient.get<VideoSourceDto[]>(`/admin/episodes/${episodeId}/sources`);
    return res.data;
  },
  createVideoSource: async (episodeId: string, input: CreateVideoSourceInput) => {
    const res = await apiClient.post<VideoSourceDto>(
      `/admin/episodes/${episodeId}/sources`,
      input,
    );
    return res.data;
  },
  deleteVideoSource: async (sourceId: string) => {
    const res = await apiClient.delete<{ deleted: boolean }>(`/admin/video-sources/${sourceId}`);
    return res.data;
  },
  createCloudflareUploadUrl: async (episodeId: string, input: CreateCloudflareUploadInput) => {
    const res = await apiClient.post<CloudflareUploadInitDto>(
      `/admin/episodes/${episodeId}/sources/cloudflare/upload-url`,
      input,
    );
    return res.data;
  },
  syncCloudflareSource: async (sourceId: string) => {
    const res = await apiClient.post<VideoSourceDto>(
      `/admin/video-sources/${sourceId}/sync-cloudflare`,
    );
    return res.data;
  },
};

function cleanEmptyStrings<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(obj)) {
    if (val === '') {
      continue;
    }
    result[key] = val;
  }
  return result;
}
