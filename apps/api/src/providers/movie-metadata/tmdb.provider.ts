import { HttpStatus, Injectable } from '@nestjs/common';
import { ErrorCode } from '@moviehub/shared';
import { AppException } from '../../common/exceptions/app.exception';
import { AppConfigService } from '../../config/app-config.service';
import {
  ExternalMovieMetadata,
  MovieMetadataProvider,
  MovieMetadataSearchResult,
} from './movie-metadata.provider.interface';

const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';

interface TmdbSearchApiItem {
  id: number;
  media_type?: 'movie' | 'tv' | 'person';
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  release_date?: string;
  first_air_date?: string;
  poster_path?: string | null;
}

interface TmdbDetailApiResponse {
  id: number;
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  release_date?: string;
  first_air_date?: string;
  runtime?: number | null;
  episode_run_time?: number[];
  production_countries?: { name: string }[];
  origin_country?: string[];
  genres?: { id: number; name: string }[];
  videos?: {
    results?: { site: string; type: string; key: string; official?: boolean }[];
  };
  credits?: {
    cast?: { name: string; character?: string; profile_path?: string | null }[];
  };
}

@Injectable()
export class TmdbProvider implements MovieMetadataProvider {
  constructor(private readonly appConfig: AppConfigService) {}

  async search(query: string, type?: 'movie' | 'tv'): Promise<MovieMetadataSearchResult[]> {
    const endpoint = type ? `/search/${type}` : '/search/multi';
    const data = await this.request<{ results?: TmdbSearchApiItem[] }>(endpoint, {
      query,
      language: 'vi-VN',
      include_adult: 'false',
    });

    return (data.results ?? [])
      .filter((item) => {
        const mediaType = type ?? item.media_type;
        return mediaType === 'movie' || mediaType === 'tv';
      })
      .slice(0, 20)
      .map((item) => {
        const mediaType = (type ?? item.media_type) as 'movie' | 'tv';
        const dateStr = item.release_date || item.first_air_date;
        const releaseYear = dateStr ? Number(dateStr.slice(0, 4)) : undefined;

        return {
          tmdbId: item.id,
          title: item.title || item.name || 'Untitled',
          originalTitle: item.original_title || item.original_name,
          releaseYear: releaseYear && !Number.isNaN(releaseYear) ? releaseYear : undefined,
          posterUrl: item.poster_path ? `${TMDB_IMAGE_BASE}/w500${item.poster_path}` : undefined,
          mediaType,
        };
      });
  }

  async getMovieDetails(
    tmdbId: number,
    type: 'movie' | 'tv' = 'movie',
  ): Promise<ExternalMovieMetadata> {
    const data = await this.request<TmdbDetailApiResponse>(`/${type}/${tmdbId}`, {
      append_to_response: 'videos,credits',
      language: 'vi-VN',
    });

    const dateStr = data.release_date || data.first_air_date;
    const releaseYear = dateStr ? Number(dateStr.slice(0, 4)) : undefined;
    const trailer = this.pickTrailer(data.videos?.results ?? []);

    return {
      tmdbId: data.id,
      title: data.title || data.name || 'Untitled',
      originalTitle: data.original_title || data.original_name,
      overview: data.overview || undefined,
      posterUrl: data.poster_path ? `${TMDB_IMAGE_BASE}/w500${data.poster_path}` : undefined,
      backdropUrl: data.backdrop_path
        ? `${TMDB_IMAGE_BASE}/w1280${data.backdrop_path}`
        : undefined,
      trailerUrl: trailer,
      releaseYear: releaseYear && !Number.isNaN(releaseYear) ? releaseYear : undefined,
      durationMins: data.runtime ?? data.episode_run_time?.[0] ?? undefined,
      country: data.production_countries?.[0]?.name || data.origin_country?.[0],
      genres: (data.genres ?? []).map((g) => ({ tmdbId: g.id, name: g.name })),
      cast: (data.credits?.cast ?? []).slice(0, 12).map((c) => ({
        name: c.name,
        character: c.character,
        profileUrl: c.profile_path ? `${TMDB_IMAGE_BASE}/w185${c.profile_path}` : undefined,
      })),
    };
  }

  private pickTrailer(
    videos: { site: string; type: string; key: string; official?: boolean }[],
  ): string | undefined {
    const youtubeVideos = videos.filter((v) => v.site === 'YouTube' && v.key);
    const chosen =
      youtubeVideos.find((v) => v.type === 'Trailer' && v.official) ??
      youtubeVideos.find((v) => v.type === 'Trailer') ??
      youtubeVideos[0];
    return chosen ? `https://www.youtube.com/watch?v=${chosen.key}` : undefined;
  }

  private async request<T>(path: string, params: Record<string, string>): Promise<T> {
    const { apiKey, baseUrl } = this.appConfig.tmdb;
    if (!apiKey) {
      throw new AppException(
        ErrorCode.FEATURE_DISABLED,
        'TMDB_API_KEY chưa được cấu hình trên máy chủ',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    const url = new URL(`${baseUrl}${path}`);
    url.searchParams.set('api_key', apiKey);
    Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));

    let response: Response;
    try {
      response = await fetch(url.toString());
    } catch {
      throw new AppException(
        ErrorCode.EXTERNAL_PROVIDER_ERROR,
        'Không thể kết nối tới TMDB API',
        HttpStatus.BAD_GATEWAY,
      );
    }

    if (response.status === 404) {
      throw new AppException(
        ErrorCode.NOT_FOUND,
        'Không tìm thấy phim trên TMDB',
        HttpStatus.NOT_FOUND,
      );
    }

    if (!response.ok) {
      throw new AppException(
        ErrorCode.EXTERNAL_PROVIDER_ERROR,
        `TMDB API trả về lỗi (${response.status})`,
        HttpStatus.BAD_GATEWAY,
      );
    }

    return (await response.json()) as T;
  }
}
