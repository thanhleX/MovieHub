import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class CreateGenreDto {
  @ApiProperty({ example: 'Tài Liệu' })
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  name!: string;

  @ApiPropertyOptional({ example: 'tai-lieu' })
  @IsOptional()
  @IsString()
  @Matches(/^[a-z0-9-]+$/, { message: 'Slug chỉ gồm chữ thường, số và dấu gạch ngang' })
  slug?: string;
}

export class UpdateGenreDto extends PartialType(CreateGenreDto) {}
