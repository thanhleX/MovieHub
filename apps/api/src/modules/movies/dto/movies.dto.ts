import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { MovieType } from '@moviehub/shared';
import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { PagePaginationDto } from '../../../common/dto/pagination.dto';

export class CreateMovieDto {
  @ApiProperty({ enum: MovieType, default: MovieType.MOVIE })
  @IsEnum(MovieType)
  type: MovieType = MovieType.MOVIE;

  @ApiProperty({ example: 'Interstellar' })
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title!: string;

  @ApiPropertyOptional({ example: 'Interstellar' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  originalTitle?: string;

  @ApiPropertyOptional({ example: 'interstellar-2014' })
  @IsOptional()
  @IsString()
  @Matches(/^[a-z0-9-]+$/, { message: 'Slug chỉ gồm chữ thường, số và dấu gạch ngang' })
  slug?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  overview?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true })
  posterUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true })
  backdropUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true })
  trailerUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1900)
  @Max(2100)
  releaseYear?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(2000)
  durationMins?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  country?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  franchiseId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  franchiseOrder?: number;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  genreIds?: string[];

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  isFeatured?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  isPublished?: boolean;
}

export class UpdateMovieDto extends PartialType(CreateMovieDto) {}

export class MovieFilterQueryDto extends PagePaginationDto {
  @ApiPropertyOptional({ enum: MovieType })
  @IsOptional()
  @IsEnum(MovieType)
  type?: MovieType;

  @ApiPropertyOptional({ description: 'Slug hoặc ID của thể loại' })
  @IsOptional()
  @IsString()
  genre?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1900)
  @Max(2100)
  year?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  franchiseId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(({ value }) => (value === undefined ? undefined : value === true || value === 'true'))
  @IsBoolean()
  featured?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ enum: ['latest', 'popular', 'rating', 'year'], default: 'latest' })
  @IsOptional()
  @IsEnum(['latest', 'popular', 'rating', 'year'])
  sort: 'latest' | 'popular' | 'rating' | 'year' = 'latest';
}

export class AdminMovieFilterQueryDto extends MovieFilterQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @Transform(({ value }) => (value === undefined ? undefined : value === true || value === 'true'))
  @IsBoolean()
  isPublished?: boolean;
}

export class TmdbSearchQueryDto {
  @ApiProperty({ example: 'Interstellar' })
  @IsString()
  @MinLength(1)
  query!: string;

  @ApiPropertyOptional({ enum: ['movie', 'tv'] })
  @IsOptional()
  @IsEnum(['movie', 'tv'])
  type?: 'movie' | 'tv';
}

export class ImportTmdbMovieDto {
  @ApiProperty({ example: 157336 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  tmdbId!: number;

  @ApiProperty({ enum: ['movie', 'tv'], default: 'movie' })
  @IsEnum(['movie', 'tv'])
  mediaType: 'movie' | 'tv' = 'movie';

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  franchiseId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  franchiseOrder?: number;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  isFeatured?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  isPublished?: boolean;
}
