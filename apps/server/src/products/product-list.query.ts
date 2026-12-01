import type {
  ProductLevelFilter,
  ProductListQueryDto,
  ProductSortField,
  ProductStatus,
} from '@pim/dtos';
import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

const MAX_PAGE_SIZE = 100;

const STATUSES: ProductStatus[] = ['draft', 'completed'];
const LEVELS: ProductLevelFilter[] = ['all', 'parent', 'variant'];
const SORTS: ProductSortField[] = ['modifiedAt', 'createdAt', 'label'];

/** Query string de GET /accounts/:accountId/products (contrato en `@pim/dtos`). */
export class ProductListQuery implements ProductListQueryDto {
  @IsOptional()
  @IsIn(STATUSES)
  status?: ProductStatus;

  @IsOptional()
  @IsIn(LEVELS)
  level?: ProductLevelFilter;

  @IsOptional()
  @IsUUID()
  parentId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;

  @IsOptional()
  @IsIn(SORTS)
  sort?: ProductSortField;

  @IsOptional()
  @IsString()
  @MaxLength(512)
  cursor?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(MAX_PAGE_SIZE)
  limit?: number;
}
