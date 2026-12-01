import {
  type CreateProductDto,
  PRODUCT_LABEL_MAX_LENGTH,
  PRODUCT_SKU_MAX_LENGTH,
} from '@pim/dtos';
import { Transform } from 'class-transformer';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

import { trimString } from './trim-string';

/** Cuerpo de POST /accounts/:accountId/products (contrato en `@pim/dtos`). */
export class CreateProductBody implements CreateProductDto {
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MaxLength(PRODUCT_SKU_MAX_LENGTH)
  sku!: string;

  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(PRODUCT_LABEL_MAX_LENGTH)
  label?: string;

  @IsOptional()
  @IsUUID()
  parentId?: string;
}
