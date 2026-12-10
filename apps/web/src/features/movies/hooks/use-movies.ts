'use client';

import {
  CreateEpisodeInput,
  CreateMovieInput,
  CreateSeasonInput,
  MovieFilterQueryInput,
  UpdateMovieInput,
} from '@moviehub/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ApiClientError } from '@/lib/api-client';
import { franchiseKeys, genreKeys, movieKeys, moviesApi } from '../api/movies.api';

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
