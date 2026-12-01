import {
  Injectable,
  Logger,
  OnApplicationBootstrap,
  OnModuleDestroy,
} from '@nestjs/common';
import { DataSource } from 'typeorm';

import { ProductImageStorage } from './product-image-storage.service';

const SWEEP_INTERVAL_MS = 60 * 60 * 1000;
const SWEEP_BATCH = 500;

/**
 * Objetos del bucket sin fila en `assets`. El margen de 24 h deja de sobra
 * tiempo para registrar una subida en curso (el ticket firmado dura 2 h).
 */
const ORPHANS_SQL = `
  SELECT o.name
  FROM storage.objects o
  WHERE o.bucket_id = $1
    AND o.created_at < now() - interval '24 hours'
    AND NOT EXISTS (SELECT 1 FROM public.assets a WHERE a.storage_path = o.name)
  ORDER BY o.created_at
  LIMIT $2`;

function objectNames(rows: unknown): string[] {
  if (!Array.isArray(rows)) return [];
  return rows.flatMap((row: unknown) =>
    typeof row === 'object' &&
    row !== null &&
    'name' in row &&
    typeof row.name === 'string'
      ? [row.name]
      : []
  );
}

/**
 * Borra cada hora las imágenes que llegaron a Storage pero nunca se
 * registraron (p. ej. se cerró la pestaña entre la subida y el registro).
 * Es idempotente: varias instancias del server pueden correrlo a la vez.
 */
@Injectable()
export class OrphanImageSweeper
  implements OnApplicationBootstrap, OnModuleDestroy
{
  private readonly logger = new Logger(OrphanImageSweeper.name);
  private timer: NodeJS.Timeout | null = null;
  private running = false;

  constructor(
    private readonly dataSource: DataSource,
    private readonly storage: ProductImageStorage
  ) {}

  onApplicationBootstrap(): void {
    this.timer = setInterval(() => void this.sweep(), SWEEP_INTERVAL_MS);
    this.timer.unref();
  }

  onModuleDestroy(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  /** Devuelve cuántos objetos borró en esta pasada. */
  async sweep(): Promise<number> {
    if (this.running) return 0;
    this.running = true;
    try {
      const rows: unknown = await this.dataSource.query(ORPHANS_SQL, [
        this.storage.bucketName,
        SWEEP_BATCH,
      ]);
      const names = objectNames(rows);
      if (names.length > 0) {
        await this.storage.remove(names);
        this.logger.log(`Borradas ${names.length} imágenes huérfanas`);
      }
      return names.length;
    } catch (error) {
      this.logger.warn(`Falló la limpieza de imágenes huérfanas: ${error}`);
      return 0;
    } finally {
      this.running = false;
    }
  }
}
