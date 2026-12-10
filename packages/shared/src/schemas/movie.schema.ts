import { z } from 'zod';
import { MovieType, VideoSourceType } from '../enums';

export const createGenreSchema = z.object({
  name: z.string().trim().min(2, 'Tên thể loại tối thiểu 2 ký tự').max(50),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, 'Slug chỉ gồm chữ thường, số và dấu gạch ngang')
    .optional()
    .or(z.literal('')),
});

export const updateGenreSchema = createGenreSchema.partial();

export const createFranchiseSchema = z.object({
  name: z.string().trim().min(2, 'Tên franchise tối thiểu 2 ký tự').max(100),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, 'Slug chỉ gồm chữ thường, số và dấu gạch ngang')
    .optional()
    .or(z.literal('')),
  description: z.string().trim().max(2000).optional().or(z.literal('')),
  posterUrl: z.string().trim().url('URL poster không hợp lệ').optional().or(z.literal('')),
  bannerUrl: z.string().trim().url('URL banner không hợp lệ').optional().or(z.literal('')),
});

export const updateFranchiseSchema = createFranchiseSchema.partial();

export const createMovieSchema = z.object({
  type: z.nativeEnum(MovieType),
  title: z.string().trim().min(1, 'Vui lòng nhập tên phim').max(200),
  originalTitle: z.string().trim().max(200).optional().or(z.literal('')),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, 'Slug chỉ gồm chữ thường, số và dấu gạch ngang')
    .optional()
    .or(z.literal('')),
  overview: z.string().trim().max(5000).optional().or(z.literal('')),
  posterUrl: z.string().trim().url('URL poster không hợp lệ').optional().or(z.literal('')),
  backdropUrl: z.string().trim().url('URL backdrop không hợp lệ').optional().or(z.literal('')),
  trailerUrl: z.string().trim().url('URL trailer không hợp lệ').optional().or(z.literal('')),
  releaseYear: z.number().int().min(1900).max(2100).optional(),
  durationMins: z.number().int().min(1).max(2000).optional(),
  country: z.string().trim().max(100).optional().or(z.literal('')),
  franchiseId: z.string().optional().or(z.literal('')),
  franchiseOrder: z.number().int().min(1).optional(),
  genreIds: z.array(z.string()),
  isFeatured: z.boolean(),
  isPublished: z.boolean(),
});

export const updateMovieSchema = createMovieSchema.partial();

export const movieFilterQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  type: z.nativeEnum(MovieType).optional(),
  genre: z.string().trim().optional(),
  year: z.coerce.number().int().min(1900).max(2100).optional(),
  franchiseId: z.string().trim().optional(),
  featured: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
  search: z.string().trim().optional(),
  sort: z.enum(['latest', 'popular', 'rating', 'year']).default('latest'),
});

export const createSeasonSchema = z.object({
  seasonNumber: z.number().int().min(1),
  title: z.string().trim().min(1, 'Vui lòng nhập tên season').max(150),
  overview: z.string().trim().max(2000).optional().or(z.literal('')),
  posterUrl: z.string().trim().url('URL poster không hợp lệ').optional().or(z.literal('')),
  releaseYear: z.number().int().min(1900).max(2100).optional(),
});

export const updateSeasonSchema = createSeasonSchema.partial();

export const createEpisodeSchema = z.object({
  seasonId: z.string().optional().or(z.literal('')),
  episodeNumber: z.number().int().min(1),
  title: z.string().trim().min(1, 'Vui lòng nhập tên tập').max(200),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, 'Slug chỉ gồm chữ thường, số và dấu gạch ngang')
    .optional()
    .or(z.literal('')),
  description: z.string().trim().max(3000).optional().or(z.literal('')),
  thumbnailUrl: z.string().trim().url('URL thumbnail không hợp lệ').optional().or(z.literal('')),
  durationMins: z.number().int().min(1).max(1000).optional(),
});

export const updateEpisodeSchema = createEpisodeSchema.partial();

export const createVideoSourceSchema = z.object({
  label: z.string().trim().min(1, 'Vui lòng nhập tên nguồn phát').max(60),
  type: z.enum([VideoSourceType.EMBED, VideoSourceType.EXTERNAL_URL]),
  url: z.string().trim().url('URL nguồn phát không hợp lệ'),
  sortOrder: z.number().int().min(0).max(100),
  isActive: z.boolean(),
});

export const createCloudflareUploadSchema = z.object({
  label: z.string().trim().min(1, 'Vui lòng nhập tên nguồn phát').max(60),
  maxDurationSeconds: z.number().int().min(60).max(21600).optional(),
});

export const importTmdbMovieSchema = z.object({
  tmdbId: z.number().int().positive(),
  mediaType: z.enum(['movie', 'tv']),
  franchiseId: z.string().optional().or(z.literal('')),
  franchiseOrder: z.number().int().min(1).optional(),
  isFeatured: z.boolean(),
  isPublished: z.boolean(),
});

export type CreateGenreInput = z.infer<typeof createGenreSchema>;
export type UpdateGenreInput = z.infer<typeof updateGenreSchema>;
export type CreateFranchiseInput = z.infer<typeof createFranchiseSchema>;
export type UpdateFranchiseInput = z.infer<typeof updateFranchiseSchema>;
export type CreateMovieInput = z.infer<typeof createMovieSchema>;
export type UpdateMovieInput = z.infer<typeof updateMovieSchema>;
export type MovieFilterQueryInput = z.infer<typeof movieFilterQuerySchema>;
export type CreateSeasonInput = z.infer<typeof createSeasonSchema>;
export type UpdateSeasonInput = z.infer<typeof updateSeasonSchema>;
export type CreateEpisodeInput = z.infer<typeof createEpisodeSchema>;
export type UpdateEpisodeInput = z.infer<typeof updateEpisodeSchema>;
export type CreateVideoSourceInput = z.infer<typeof createVideoSourceSchema>;
export type CreateCloudflareUploadInput = z.infer<typeof createCloudflareUploadSchema>;
export type ImportTmdbMovieInput = z.infer<typeof importTmdbMovieSchema>;
