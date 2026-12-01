import { randomUUID } from 'node:crypto';

import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  type ImageUploadTicketDto,
  MAX_IMAGES_PER_PRODUCT,
  type ProductImageDto,
  type ProductImageMimeType,
} from '@pim/dtos';
import { DataSource, EntityManager, Repository } from 'typeorm';

import { AssetEntity } from '../../entities/asset.entity';
import { ProductEntity } from '../../entities/product.entity';
import type {
  ImageUploadRequestBody,
  RegisterProductImageBody,
} from './product-image.bodies';
import { ProductImageStorage } from './product-image-storage.service';

const EXTENSIONS: Record<ProductImageMimeType, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
};

interface ProductScope {
  accountId: string;
  productId: string;
}

function assertCapacity(currentCount: number): void {
  if (currentCount >= MAX_IMAGES_PER_PRODUCT) {
    throw new ConflictException(
      `El producto ya tiene el máximo de ${MAX_IMAGES_PER_PRODUCT} imágenes`
    );
  }
}

function nextPosition(assets: Pick<AssetEntity, 'position'>[]): number {
  return assets.reduce((max, asset) => Math.max(max, asset.position + 1), 0);
}

/** Solo se aceptan rutas firmadas para este producto y con la extensión del formato declarado. */
function assertOwnPath(
  { accountId, productId }: ProductScope,
  body: RegisterProductImageBody
): void {
  const expectedPrefix = `${accountId}/${productId}/`;
  const expectedExtension = `.${EXTENSIONS[body.mimeType]}`;
  if (
    !body.path.startsWith(expectedPrefix) ||
    !body.path.endsWith(expectedExtension)
  ) {
    throw new BadRequestException('La ruta de la imagen no es válida');
  }
}

/** Bloquea la fila del producto para serializar los cambios de su galería. */
async function lockProduct(
  manager: EntityManager,
  { accountId, productId }: ProductScope
): Promise<void> {
  const product = await manager.findOne(ProductEntity, {
    where: { id: productId, accountId },
    select: { id: true },
    lock: { mode: 'pessimistic_write' },
  });
  if (!product) {
    throw new NotFoundException('Producto no encontrado');
  }
}

async function findImageOrThrow(
  manager: EntityManager,
  productId: string,
  imageId: string
): Promise<AssetEntity> {
  const asset = await manager.findOne(AssetEntity, {
    where: { id: imageId, productId },
  });
  if (!asset) {
    throw new NotFoundException('Imagen no encontrada');
  }
  return asset;
}

async function promoteFirstImage(
  manager: EntityManager,
  productId: string
): Promise<void> {
  const [first] = await manager.find(AssetEntity, {
    where: { productId },
    select: { id: true },
    order: { position: 'ASC', createdAt: 'ASC' },
    take: 1,
  });
  if (first) {
    await manager.update(AssetEntity, { id: first.id }, { isMain: true });
  }
}

@Injectable()
export class ProductImagesService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(ProductEntity)
    private readonly products: Repository<ProductEntity>,
    @InjectRepository(AssetEntity)
    private readonly assets: Repository<AssetEntity>,
    private readonly storage: ProductImageStorage
  ) {}

  async list(scope: ProductScope): Promise<ProductImageDto[]> {
    await this.assertProduct(scope);
    return this.listImages(this.assets.manager, scope.productId);
  }

  async createUploadTicket(
    scope: ProductScope,
    body: ImageUploadRequestBody
  ): Promise<ImageUploadTicketDto> {
    await this.assertProduct(scope);
    assertCapacity(
      await this.assets.count({ where: { productId: scope.productId } })
    );
    const path = `${scope.accountId}/${scope.productId}/${randomUUID()}.${
      EXTENSIONS[body.mimeType]
    }`;
    const token = await this.storage.createUploadToken(path);
    return { bucket: this.storage.bucketName, path, token };
  }

  /**
   * Vincula al producto una imagen ya subida. Es idempotente: registrar dos
   * veces la misma ruta no duplica la fila. La primera imagen queda como principal.
   */
  async register(
    scope: ProductScope,
    uploadedBy: string,
    body: RegisterProductImageBody
  ): Promise<ProductImageDto[]> {
    assertOwnPath(scope, body);
    if (!(await this.storage.exists(body.path))) {
      throw new BadRequestException('La imagen no se encontró en Storage');
    }

    return this.dataSource.transaction(async (manager) => {
      await lockProduct(manager, scope);
      const current = await manager.find(AssetEntity, {
        where: { productId: scope.productId },
        select: { id: true, storagePath: true, isMain: true, position: true },
      });
      if (!current.some((asset) => asset.storagePath === body.path)) {
        assertCapacity(current.length);
        await manager.insert(AssetEntity, {
          accountId: scope.accountId,
          productId: scope.productId,
          storagePath: body.path,
          filename: body.filename,
          mimeType: body.mimeType,
          sizeBytes: String(body.sizeBytes),
          isMain: !current.some((asset) => asset.isMain),
          position: nextPosition(current),
          uploadedBy,
        });
      }
      return this.listImages(manager, scope.productId);
    });
  }

  async setMain(
    scope: ProductScope,
    imageId: string
  ): Promise<ProductImageDto[]> {
    return this.dataSource.transaction(async (manager) => {
      await lockProduct(manager, scope);
      await findImageOrThrow(manager, scope.productId, imageId);
      // Dos sentencias: el índice único parcial no admite dos principales ni por un instante.
      await manager.update(
        AssetEntity,
        { productId: scope.productId, isMain: true },
        { isMain: false }
      );
      await manager.update(AssetEntity, { id: imageId }, { isMain: true });
      return this.listImages(manager, scope.productId);
    });
  }

  /** Borra la fila (y promueve otra principal si hacía falta); el archivo se borra al confirmar. */
  async remove(
    scope: ProductScope,
    imageId: string
  ): Promise<ProductImageDto[]> {
    const { images, storagePath } = await this.dataSource.transaction(
      async (manager) => {
        await lockProduct(manager, scope);
        const asset = await findImageOrThrow(manager, scope.productId, imageId);
        await manager.delete(AssetEntity, { id: asset.id });
        if (asset.isMain) {
          await promoteFirstImage(manager, scope.productId);
        }
        return {
          images: await this.listImages(manager, scope.productId),
          storagePath: asset.storagePath,
        };
      }
    );
    await this.storage.remove([storagePath]);
    return images;
  }

  private async assertProduct({
    accountId,
    productId,
  }: ProductScope): Promise<void> {
    const found = await this.products.existsBy({ id: productId, accountId });
    if (!found) {
      throw new NotFoundException('Producto no encontrado');
    }
  }

  private async listImages(
    manager: EntityManager,
    productId: string
  ): Promise<ProductImageDto[]> {
    const assets = await manager.find(AssetEntity, {
      where: { productId },
      order: { position: 'ASC', createdAt: 'ASC' },
      take: MAX_IMAGES_PER_PRODUCT,
    });
    return assets.map((asset) => this.toDto(asset));
  }

  private toDto(asset: AssetEntity): ProductImageDto {
    return {
      id: asset.id,
      url: this.storage.publicUrl(asset.storagePath),
      filename: asset.filename,
      mimeType: asset.mimeType,
      sizeBytes: asset.sizeBytes === null ? null : Number(asset.sizeBytes),
      isMain: asset.isMain,
      position: asset.position,
      createdAt: asset.createdAt.toISOString(),
    };
  }
}
