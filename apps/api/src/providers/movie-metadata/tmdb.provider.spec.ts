import { ErrorCode } from '@moviehub/shared';
import { AppConfigService } from '../../config/app-config.service';
import { TmdbProvider } from './tmdb.provider';

describe('TmdbProvider', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  it('throws FEATURE_DISABLED when TMDB_API_KEY is missing', async () => {
    const provider = new TmdbProvider({
      tmdb: { apiKey: '', baseUrl: 'https://api.themoviedb.org/3' },
    } as AppConfigService);

    await expect(provider.search('Inception')).rejects.toMatchObject({
      errorCode: ErrorCode.FEATURE_DISABLED,
    });
  });

  it('maps TMDB search results filtering out person entries', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        results: [
          {
            id: 27205,
            media_type: 'movie',
            title: 'Inception',
            original_title: 'Inception',
            release_date: '2010-07-15',
            poster_path: '/poster.jpg',
          },
          {
            id: 999,
            media_type: 'person',
            name: 'Christopher Nolan',
          },
        ],
      }),
    } as Response);

    const provider = new TmdbProvider({
      tmdb: { apiKey: 'test-key', baseUrl: 'https://api.themoviedb.org/3' },
    } as AppConfigService);

    const results = await provider.search('Inception');

    expect(results).toEqual([
      {
        tmdbId: 27205,
        title: 'Inception',
        originalTitle: 'Inception',
        releaseYear: 2010,
        posterUrl: 'https://image.tmdb.org/t/p/w500/poster.jpg',
        mediaType: 'movie',
      },
    ]);
  });

  it('maps TMDB details with trailer and cast', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        id: 157336,
        title: 'Interstellar',
        original_title: 'Interstellar',
        overview: 'Space exploration',
        poster_path: '/p.jpg',
        backdrop_path: '/b.jpg',
        release_date: '2014-11-05',
        runtime: 169,
        production_countries: [{ name: 'United States of America' }],
        genres: [{ id: 878, name: 'Khoa Học Viễn Tưởng' }],
        videos: {
          results: [{ site: 'YouTube', type: 'Trailer', key: 'zSWdZVtXT7E', official: true }],
        },
        credits: {
          cast: [{ name: 'Matthew McConaughey', character: 'Cooper', profile_path: '/c.jpg' }],
        },
      }),
    } as Response);

    const provider = new TmdbProvider({
      tmdb: { apiKey: 'test-key', baseUrl: 'https://api.themoviedb.org/3' },
    } as AppConfigService);

    const detail = await provider.getMovieDetails(157336, 'movie');

    expect(detail.tmdbId).toBe(157336);
    expect(detail.trailerUrl).toBe('https://www.youtube.com/watch?v=zSWdZVtXT7E');
    expect(detail.cast).toHaveLength(1);
    expect(detail.genres[0]).toEqual({ tmdbId: 878, name: 'Khoa Học Viễn Tưởng' });
  });
});
