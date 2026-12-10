import { CloudflareVideoStatus, MovieType, VideoSourceType } from '../enums';

export interface GenreDto {
  id: string;
  name: string;
  slug: string;
  tmdbId: number | null;
  movieCount?: number;
}

export interface FranchiseSummaryDto {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  posterUrl: string | null;
  bannerUrl: string | null;
  movieCount?: number;
}

export interface MovieCastMember {
  name: string;
  character?: string;
  profileUrl?: string;
}

export interface MovieSummaryDto {
  id: string;
  type: MovieType;
  title: string;
  originalTitle: string | null;
  slug: string;
  overview: string | null;
  posterUrl: string | null;
  backdropUrl: string | null;
  releaseYear: number | null;
  durationMins: number | null;
  country: string | null;
  isFeatured: boolean;
  isPublished: boolean;
  viewCount: number;
  avgRating: number;
  ratingCount: number;
  franchiseId: string | null;
  franchiseOrder: number | null;
  franchise: { id: string; name: string; slug: string } | null;
  genres: { id: string; name: string; slug: string }[];
  createdAt: string;
}

export interface EpisodeSummaryDto {
  id: string;
  movieId: string;
  seasonId: string | null;
  episodeNumber: number;
  title: string;
  slug: string;
  description: string | null;
  thumbnailUrl: string | null;
  durationMins: number | null;
}

export interface SeasonWithEpisodesDto {
  id: string;
  movieId: string;
  seasonNumber: number;
  title: string;
  overview: string | null;
  posterUrl: string | null;
  releaseYear: number | null;
  episodes: EpisodeSummaryDto[];
}

export interface MovieDetailDto extends MovieSummaryDto {
  tmdbId: number | null;
  trailerUrl: string | null;
  cast: MovieCastMember[] | null;
  seasons: SeasonWithEpisodesDto[];
  episodes: EpisodeSummaryDto[];
}

export interface VideoSourceDto {
  id: string;
  episodeId: string;
  label: string;
  type: VideoSourceType;
  url: string | null;
  playbackUrl?: string | null;
  cloudflareVideoUid: string | null;
  cloudflareStatus?: CloudflareVideoStatus | null;
  isActive: boolean;
  sortOrder: number;
}

export interface TmdbSearchResultDto {
  tmdbId: number;
  title: string;
  originalTitle?: string;
  releaseYear?: number;
  posterUrl?: string;
  mediaType: 'movie' | 'tv';
}

export interface CloudflareUploadInitDto {
  source: VideoSourceDto;
  uploadUrl: string;
  uid: string;
}

export interface EpisodeDetailDto extends EpisodeSummaryDto {
  movie: {
    id: string;
    title: string;
    slug: string;
    type: MovieType;
    posterUrl: string | null;
  };
  season: {
    id: string;
    seasonNumber: number;
    title: string;
  } | null;
  videoSources: VideoSourceDto[];
  siblingEpisodes: EpisodeSummaryDto[];
}

export interface FranchiseDetailDto extends FranchiseSummaryDto {
  movies: MovieSummaryDto[];
}
