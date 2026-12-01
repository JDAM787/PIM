import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { ProductDetailDto } from '@pim/dtos';
import { Repository } from 'typeorm';

import { AssetEntity } from '../entities/asset.entity';
import { ProductEntity } from '../entities/product.entity';
import { ProductImageStorage } from './images/product-image-storage.service';
import { type ProductDetailRow, toDetail } from './product-detail.mapper';

/** Ficha de un producto: una sola consulta con padre, autor e imagen principal. */
@Injectable()
export class ProductDetailService {
  constructor(
    @InjectRepository(ProductEntity)
    private readonly products: Repository<ProductEntity>,
    private readonly storage: ProductImageStorage
  ) {}

  async get(accountId: string, productId: string): Promise<ProductDetailDto> {
    const row = await this.products
      .createQueryBuilder('p')
      .leftJoin('p.parent', 'pp')
      .leftJoin('p.creator', 'u')
      .leftJoin(AssetEntity, 'a', 'a.product_id = p.id AND a.is_main = true')
      .select([
        'p.id AS id',
        'p.sku AS sku',
        'p.name AS name',
        'p.status AS status',
        'p.parent_id AS parent_id',
        'p.created_at AS created_at',
        'p.updated_at AS updated_at',
        'pp.sku AS parent_sku',
        'pp.name AS parent_name',
        'u.id AS creator_id',
        'u.full_name AS creator_name',
        'u.email AS creator_email',
        'a.storage_path AS main_image_path',
        '(SELECT COUNT(*) FROM products v WHERE v.parent_id = p.id)::int AS variant_count',
      ])
      .where('p.id = :productId AND p.account_id = :accountId', {
        productId,
        accountId,
      })
      .getRawOne<ProductDetailRow>();

    if (!row) {
      throw new NotFoundException('Producto no encontrado');
    }
    return toDetail(row, (path) => this.storage.publicUrl(path));
  }
}
