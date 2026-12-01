import {
  type ImageUploadRequestDto,
  MAX_PRODUCT_IMAGE_BYTES,
  PRODUCT_IMAGE_MIME_TYPES,
  type ProductImageMimeType,
  type RegisterProductImageDto,
} from '@pim/dtos';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

const UUID = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}';

/** `<accountId>/<productId>/<uuid>.<ext>`: el único formato que firma el server. */
const STORAGE_PATH_PATTERN = new RegExp(
  `^${UUID}/${UUID}/${UUID}\\.(jpg|png|webp|avif)$`
);

export class ImageUploadRequestBody implements ImageUploadRequestDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  filename!: string;

  @IsIn(PRODUCT_IMAGE_MIME_TYPES)
  mimeType!: ProductImageMimeType;

  @IsInt()
  @Min(1)
  @Max(MAX_PRODUCT_IMAGE_BYTES)
  sizeBytes!: number;
}

export class RegisterProductImageBody
  extends ImageUploadRequestBody
  implements RegisterProductImageDto
{
  @IsString()
  @Matches(STORAGE_PATH_PATTERN)
  path!: string;
}
