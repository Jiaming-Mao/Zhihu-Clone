import { IsOptional, IsInt, Min, Max, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export class PaginationDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  offset?: number = 0;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 20;
}

export class CursorPaginationDto {
  @IsOptional()
  @IsString()
  cursor?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 20;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  offset: number;
  limit: number;
  hasMore: boolean;
}

export interface CursorPaginatedResult<T> {
  data: T[];
  nextCursor: string | null;
  hasMore: boolean;
}

export function createPaginatedResult<T>(
  data: T[],
  total: number,
  offset: number,
  limit: number,
): PaginatedResult<T> {
  return {
    data,
    total,
    offset,
    limit,
    hasMore: offset + limit < total,
  };
}

export function createCursorPaginatedResult<T>(
  data: T[],
  nextCursor: string | null,
  hasMore: boolean,
): CursorPaginatedResult<T> {
  return {
    data,
    nextCursor,
    hasMore,
  };
}
