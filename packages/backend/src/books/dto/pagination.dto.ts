import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Min } from 'class-validator';

export class PaginationQueryDto {
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @IsOptional()
  limit?: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @IsOptional()
  offset?: number;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsIn(['COMPLETED', 'READING', 'WANT_TO_READ'])
  status?: 'COMPLETED' | 'READING' | 'WANT_TO_READ';

  @IsOptional()
  @IsIn(['asc', 'desc'])
  sortByStatus?: 'asc' | 'desc';
}
