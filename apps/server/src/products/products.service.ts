import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { ProductListResponseDto, ProductSortField } from '@pim/dtos';
import { Repository, SelectQueryBuilder } from 'typeorm';

import { AssetEntity } from '../entities/asset.entity';
import { ProductEntity, ProductStatus } from '../entities/product.entity';
import { ProductImageStorage } from './images/product-image-storage.service';
import {
  decodeCursor,
  encodeCursor,
  type ProductCursor,
} from './product-cursor';
import { type ProductListRow, toListItem } from './product-list.mapper';
import type { ProductListQuery } from './product-list.query';

const DEFAULT_PAGE_SIZE = 25;

interface SortSpec {
  column: string;
  /** Expresión que serializa el valor de orden sin perder precisión (va al cursor). */
  key: string;
  /** Tipo con el que se compara el valor del cursor. */
  cast: 'timestamptz' | 'text';
  direction: 'ASC' | 'DESC';
}

const isoKey = (column: string) =>
  `to_char(${column} AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"')`;

const sorts: Record<ProductSortField, SortSpec> = {
  modifiedAt: {
    column: 'p.updated_at',
    key: isoKey('p.updated_at'),
    cast: 'timestamptz',
    direction: 'DESC',
  },
  createdAt: {
    column: 'p.created_at',
    key: isoKey('p.created_at'),
    cast: 'timestamptz',
    direction: 'DESC',
  },
  label: { column: 'p.name', key: 'p.name', cast: 'text', direction: 'ASC' },
};

type ProductQuery = SelectQueryBuilder<ProductEntity>;

const HAS_VARIANTS =
  'EXISTS (SELECT 1 FROM products v WHERE v.parent_id = p.id)';

function applyLevel(qb: ProductQuery, query: ProductListQuery): void {
  if (query.parentId) {
    qb.andWhere('p.parent_id = :parentId', { parentId: query.parentId });
    return;
  }
  if (query.level === 'variant') {
    qb.andWhere('p.parent_id IS NOT NULL');
    return;
  }
  qb.andWhere('p.parent_id IS NULL');
  if (query.level === 'parent') qb.andWhere(HAS_VARIANTS);
}

function applyStatus(qb: ProductQuery, query: ProductListQuery): void {
  if (!query.status) return;
  const operator = query.status === 'completed' ? '=' : '<>';
  qb.andWhere(`p.status ${operator} :published`, {
    published: ProductStatus.PUBLISHED,
  });
}

function applySearch(qb: ProductQuery, query: ProductListQuery): void {
  const term = query.search?.trim();
  if (!term) return;
  const escaped = term.replace(/[\\%_]/g, '\\$&');
  qb.andWhere('(p.name ILIKE :term OR p.sku ILIKE :term)', {
    term: `%${escaped}%`,
  });
}

function applyCursor(qb: ProductQuery, sort: SortSpec, raw: string): void {
  const cursor = decodeCursor(raw);
  if (sort.cast === 'timestamptz' && Number.isNaN(Date.parse(cursor.key))) {
    throw new BadRequestException('Cursor inválido');
  }
  const operator = sort.direction === 'DESC' ? '<' : '>';
  qb.andWhere(
    `(${sort.column}, p.id) ${operator} (CAST(:cursorKey AS ${sort.cast}), CAST(:cursorId AS uuid))`,
    { cursorKey: cursor.key, cursorId: cursor.id }
  );
}

function nextCursorOf(
  rows: ProductListRow[],
  limit: number
): ProductCursor | null {
  if (rows.length <= limit) return null;
  const last = rows[limit - 1];
  return last ? { key: last.sort_key, id: last.id } : null;
}

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(ProductEntity)
    private readonly products: Repository<ProductEntity>,
    private readonly storage: ProductImageStorage
  ) {}

  /** Página del catálogo con paginación por keyset y la imagen principal de cada producto. */
  async list(
    accountId: string,
    query: ProductListQuery
  ): Promise<ProductListResponseDto> {
    const limit = query.limit ?? DEFAULT_PAGE_SIZE;
    const sort = sorts[query.sort ?? 'modifiedAt'];
    const filtered = this.filtered(accountId, query);

    const [total, rows] = await Promise.all([
      filtered.getCount(),
      this.page(filtered.clone(), sort, query.cursor, limit),
    ]);
    const next = nextCursorOf(rows, limit);
    const publicUrl = (path: string) => this.storage.publicUrl(path);

    return {
      items: rows.slice(0, limit).map((row) => toListItem(row, publicUrl)),
      total,
      nextCursor: next ? encodeCursor(next) : null,
    };
  }

  private filtered(accountId: string, query: ProductListQuery): ProductQuery {
    const qb = this.products
      .createQueryBuilder('p')
      .where('p.account_id = :accountId', { accountId });
    applyLevel(qb, query);
    applyStatus(qb, query);
    applySearch(qb, query);
    return qb;
  }

  private page(
    qb: ProductQuery,
    sort: SortSpec,
    cursor: string | undefined,
    limit: number
  ): Promise<ProductListRow[]> {
    if (cursor) applyCursor(qb, sort, cursor);
    return qb
      .leftJoin('p.category', 'c')
      .leftJoin('c.parent', 'cp')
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
        'c.name AS category_name',
        'cp.name AS parent_category_name',
        'u.id AS creator_id',
        'u.full_name AS creator_name',
        'u.email AS creator_email',
        'a.storage_path AS main_image_path',
        '(SELECT COUNT(*) FROM products v WHERE v.parent_id = p.id)::int AS variant_count',
        `${sort.key} AS sort_key`,
      ])
      .orderBy(sort.column, sort.direction)
      .addOrderBy('p.id', sort.direction)
      .limit(limit + 1)
      .getRawMany<ProductListRow>();
  }
}
