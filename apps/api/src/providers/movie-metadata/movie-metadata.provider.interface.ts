export const MOVIE_METADATA_PROVIDER = Symbol('MOVIE_METADATA_PROVIDER');

export interface ExternalMovieMetadata {
  tmdbId: number;
  title: string;
  originalTitle?: string;
  overview?: string;
  posterUrl?: string;
  backdropUrl?: string;
  trailerUrl?: string;
  releaseYear?: number;
  durationMins?: number;
  country?: string;
  genres: { tmdbId: number; name: string }[];
  cast: { name: string; character?: string; profileUrl?: string }[];
}

export interface MovieMetadataSearchResult {
  tmdbId: number;
  title: string;
  originalTitle?: string;
  releaseYear?: number;
  posterUrl?: string;
  mediaType: 'movie' | 'tv';
}

export interface MovieMetadataProvider {
  search(query: string, type?: 'movie' | 'tv'): Promise<MovieMetadataSearchResult[]>;
  getMovieDetails(tmdbId: number, type?: 'movie' | 'tv'): Promise<ExternalMovieMetadata>;
}
