'use client';

import {
  CreateCloudflareUploadInput,
  CreateEpisodeInput,
  CreateMovieInput,
  CreateSeasonInput,
  CreateVideoSourceInput,
  ImportTmdbMovieInput,
  MovieFilterQueryInput,
  UpdateMovieInput,
} from '@moviehub/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ApiClientError } from '@/lib/api-client';
import {
  franchiseKeys,
  genreKeys,
  movieKeys,
  moviesApi,
  tmdbKeys,
  videoSourceKeys,
} from '../api/movies.api';

function getErrMsg(err: unknown, fallback: string) {
  if (err instanceof ApiClientError) return err.message;
  return err instanceof Error ? err.message : fallback;
}

export function useMoviesQuery(filters: Partial<MovieFilterQueryInput> = {}) {
  return useQuery({
    queryKey: movieKeys.list(filters),
    queryFn: () => moviesApi.getMovies(filters),
  });
}

export function useFeaturedMoviesQuery(limit = 6) {
  return useQuery({
    queryKey: movieKeys.featured(limit),
    queryFn: () => moviesApi.getFeatured(limit),
  });
}

export function useMovieDetailQuery(slug: string) {
  return useQuery({
    queryKey: movieKeys.detail(slug),
    queryFn: () => moviesApi.getMovieBySlug(slug),
    enabled: Boolean(slug),
  });
}

export function useEpisodeDetailQuery(movieSlug: string, episodeSlug: string) {
  return useQuery({
    queryKey: movieKeys.episode(movieSlug, episodeSlug),
    queryFn: () => moviesApi.getEpisodeBySlugs(movieSlug, episodeSlug),
    enabled: Boolean(movieSlug && episodeSlug),
  });
}

export function useGenresQuery() {
  return useQuery({
    queryKey: genreKeys.list(),
    queryFn: moviesApi.getGenres,
  });
}

export function useFranchisesQuery(params: { page?: number; limit?: number; search?: string } = {}) {
  return useQuery({
    queryKey: franchiseKeys.list(params),
    queryFn: () => moviesApi.getFranchises(params),
  });
}

export function useFranchiseDetailQuery(slug: string) {
  return useQuery({
    queryKey: franchiseKeys.detail(slug),
    queryFn: () => moviesApi.getFranchiseBySlug(slug),
    enabled: Boolean(slug),
  });
}

export function useAdminMoviesQuery(filters: Partial<MovieFilterQueryInput> = {}) {
  return useQuery({
    queryKey: movieKeys.adminList(filters),
    queryFn: () => moviesApi.getAdminMovies(filters),
  });
}

export function useAdminMovieDetailQuery(id: string | null) {
  return useQuery({
    queryKey: movieKeys.adminDetail(id ?? ''),
    queryFn: () => moviesApi.getAdminMovieById(id!),
    enabled: Boolean(id),
  });
}

export function useCreateMovieMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateMovieInput) => moviesApi.createMovie(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: movieKeys.all });
      toast.success('Đã tạo phim mới');
    },
    onError: (err) => toast.error(getErrMsg(err, 'Tạo phim thất bại')),
  });
}

export function useUpdateMovieMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateMovieInput }) =>
      moviesApi.updateMovie(id, input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: movieKeys.all });
      toast.success('Đã cập nhật phim');
    },
    onError: (err) => toast.error(getErrMsg(err, 'Cập nhật phim thất bại')),
  });
}

export function useDeleteMovieMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => moviesApi.deleteMovie(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: movieKeys.all });
      toast.success('Đã xóa phim');
    },
    onError: (err) => toast.error(getErrMsg(err, 'Xóa phim thất bại')),
  });
}

export function useCreateGenreMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: moviesApi.createGenre,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: genreKeys.all });
      toast.success('Đã tạo thể loại mới');
    },
    onError: (err) => toast.error(getErrMsg(err, 'Tạo thể loại thất bại')),
  });
}

export function useDeleteGenreMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: moviesApi.deleteGenre,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: genreKeys.all });
      toast.success('Đã xóa thể loại');
    },
    onError: (err) => toast.error(getErrMsg(err, 'Xóa thể loại thất bại')),
  });
}

export function useCreateFranchiseMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: moviesApi.createFranchise,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: franchiseKeys.all });
      toast.success('Đã tạo franchise mới');
    },
    onError: (err) => toast.error(getErrMsg(err, 'Tạo franchise thất bại')),
  });
}

export function useDeleteFranchiseMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: moviesApi.deleteFranchise,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: franchiseKeys.all });
      toast.success('Đã xóa franchise');
    },
    onError: (err) => toast.error(getErrMsg(err, 'Xóa franchise thất bại')),
  });
}

export function useCreateSeasonMutation(movieId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateSeasonInput) => moviesApi.createSeason(movieId, input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: movieKeys.adminDetail(movieId) });
      qc.invalidateQueries({ queryKey: movieKeys.details() });
      toast.success('Đã thêm season');
    },
    onError: (err) => toast.error(getErrMsg(err, 'Thêm season thất bại')),
  });
}

export function useDeleteSeasonMutation(movieId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => moviesApi.deleteSeason(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: movieKeys.adminDetail(movieId) });
      qc.invalidateQueries({ queryKey: movieKeys.details() });
      toast.success('Đã xóa season');
    },
    onError: (err) => toast.error(getErrMsg(err, 'Xóa season thất bại')),
  });
}

export function useCreateEpisodeMutation(movieId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateEpisodeInput) => moviesApi.createEpisode(movieId, input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: movieKeys.adminDetail(movieId) });
      qc.invalidateQueries({ queryKey: movieKeys.details() });
      toast.success('Đã thêm tập phim');
    },
    onError: (err) => toast.error(getErrMsg(err, 'Thêm tập phim thất bại')),
  });
}

export function useDeleteEpisodeMutation(movieId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => moviesApi.deleteEpisode(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: movieKeys.adminDetail(movieId) });
      qc.invalidateQueries({ queryKey: movieKeys.details() });
      toast.success('Đã xóa tập phim');
    },
    onError: (err) => toast.error(getErrMsg(err, 'Xóa tập phim thất bại')),
  });
}

export function useTmdbSearchQuery(query: string, type?: 'movie' | 'tv') {
  return useQuery({
    queryKey: tmdbKeys.search(query, type),
    queryFn: () => moviesApi.searchTmdb(query, type),
    enabled: query.trim().length >= 2,
    retry: false,
  });
}

export function useImportTmdbMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: ImportTmdbMovieInput) => moviesApi.importFromTmdb(input),
    onSuccess: (movie) => {
      qc.invalidateQueries({ queryKey: movieKeys.all });
      qc.invalidateQueries({ queryKey: genreKeys.all });
      toast.success(`Đã import "${movie.title}" từ TMDB`);
    },
    onError: (err) => toast.error(getErrMsg(err, 'Import TMDB thất bại')),
  });
}

export function useAdminEpisodeSourcesQuery(episodeId: string | null) {
  return useQuery({
    queryKey: videoSourceKeys.adminByEpisode(episodeId ?? ''),
    queryFn: () => moviesApi.getAdminEpisodeSources(episodeId!),
    enabled: Boolean(episodeId),
  });
}

export function useCreateVideoSourceMutation(episodeId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateVideoSourceInput) => moviesApi.createVideoSource(episodeId, input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: videoSourceKeys.adminByEpisode(episodeId) });
      qc.invalidateQueries({ queryKey: movieKeys.details() });
      toast.success('Đã thêm nguồn phát');
    },
    onError: (err) => toast.error(getErrMsg(err, 'Thêm nguồn phát thất bại')),
  });
}

export function useDeleteVideoSourceMutation(episodeId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (sourceId: string) => moviesApi.deleteVideoSource(sourceId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: videoSourceKeys.adminByEpisode(episodeId) });
      qc.invalidateQueries({ queryKey: movieKeys.details() });
      toast.success('Đã xóa nguồn phát');
    },
    onError: (err) => toast.error(getErrMsg(err, 'Xóa nguồn phát thất bại')),
  });
}

export function useCreateCloudflareUploadMutation(episodeId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateCloudflareUploadInput) =>
      moviesApi.createCloudflareUploadUrl(episodeId, input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: videoSourceKeys.adminByEpisode(episodeId) });
    },
    onError: (err) => toast.error(getErrMsg(err, 'Không thể tạo Cloudflare upload URL')),
  });
}

export function useSyncCloudflareMutation(episodeId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (sourceId: string) => moviesApi.syncCloudflareSource(sourceId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: videoSourceKeys.adminByEpisode(episodeId) });
      qc.invalidateQueries({ queryKey: movieKeys.details() });
      toast.success('Đã cập nhật trạng thái Cloudflare Stream');
    },
    onError: (err) => toast.error(getErrMsg(err, 'Đồng bộ trạng thái thất bại')),
  });
}
