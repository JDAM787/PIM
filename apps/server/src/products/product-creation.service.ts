import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { ProductDetailDto } from '@pim/dtos';
import { Repository } from 'typeorm';

import { ProductEntity } from '../entities/product.entity';
import type { CreateProductBody } from './create-product.body';
import { isUniqueViolation } from './is-unique-violation';
import { ProductDetailService } from './product-detail.service';

function skuTaken(sku: string): ConflictException {
  return new ConflictException(`Ya existe un producto con el SKU "${sku}"`);
}

/** Alta manual de productos y variantes. */
@Injectable()
export class ProductCreationService {
  constructor(
    @InjectRepository(ProductEntity)
    private readonly products: Repository<ProductEntity>,
    private readonly detail: ProductDetailService
  ) {}

  async create(
    accountId: string,
    userId: string,
    body: CreateProductBody
  ): Promise<ProductDetailDto> {
    const [, exists] = await Promise.all([
      this.assertParent(accountId, body.parentId),
      this.products.exists({ where: { accountId, sku: body.sku } }),
    ]);
    if (exists) throw skuTaken(body.sku);

    const id = await this.insert({
      accountId,
      parentId: body.parentId ?? null,
      sku: body.sku,
      name: body.label ?? '',
      createdBy: userId,
    });
    return this.detail.get(accountId, id);
  }

  private async insert(values: Partial<ProductEntity>): Promise<string> {
    try {
      const saved = await this.products.save(this.products.create(values));
      return saved.id;
    } catch (error) {
      // Dos altas simultáneas con el mismo SKU: el índice único decide.
      if (isUniqueViolation(error)) throw skuTaken(values.sku ?? '');
      throw error;
    }
  }

  /** El padre debe ser de la cuenta y de primer nivel (no hay variantes de variantes). */
  private async assertParent(
    accountId: string,
    parentId: string | undefined
  ): Promise<void> {
    if (!parentId) return;
    const parent = await this.products.findOne({
      where: { id: parentId, accountId },
      select: { id: true, parentId: true },
    });
    if (!parent) {
      throw new NotFoundException('Producto padre no encontrado');
    }
    if (parent.parentId) {
      throw new BadRequestException('Una variante no puede tener variantes');
    }
  }
}
