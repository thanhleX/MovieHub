import { Module } from '@nestjs/common';
import { MOVIE_METADATA_PROVIDER } from '../../providers/movie-metadata/movie-metadata.provider.interface';
import { TmdbProvider } from '../../providers/movie-metadata/tmdb.provider';
import { MoviesController } from './movies.controller';
import { MoviesService } from './movies.service';

@Module({
  controllers: [MoviesController],
  providers: [
    MoviesService,
    {
      provide: MOVIE_METADATA_PROVIDER,
      useClass: TmdbProvider,
    },
  ],
  exports: [MoviesService],
})
export class MoviesModule {}
