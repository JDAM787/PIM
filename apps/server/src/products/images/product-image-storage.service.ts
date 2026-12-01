import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

type BucketApi = ReturnType<SupabaseClient['storage']['from']>;

const DEFAULT_BUCKET = 'product-images';

/**
 * Acceso a Supabase Storage con la service role key. Solo vive en el server:
 * firma las subidas y borra objetos después de validar la membresía de la cuenta.
 */
@Injectable()
export class ProductImageStorage {
  private readonly logger = new Logger(ProductImageStorage.name);
  readonly bucketName: string;
  private readonly bucket: BucketApi;

  constructor(config: ConfigService) {
    const client = createClient(
      config.getOrThrow<string>('SUPABASE_URL'),
      config.getOrThrow<string>('SUPABASE_SERVICE_ROLE_KEY'),
      { auth: { persistSession: false, autoRefreshToken: false } }
    );
    this.bucketName = config.get<string>(
      'SUPABASE_IMAGES_BUCKET',
      DEFAULT_BUCKET
    );
    this.bucket = client.storage.from(this.bucketName);
  }

  /** Token de subida de un solo uso para `path` (Supabase lo expira a las 2 h). */
  async createUploadToken(path: string): Promise<string> {
    const { data, error } = await this.bucket.createSignedUploadUrl(path);
    if (error) {
      this.logger.error(`No se pudo firmar la subida: ${error.message}`);
      throw new InternalServerErrorException('No se pudo preparar la subida');
    }
    return data.token;
  }

  /** `exists` devuelve `false` si el objeto no está y lanza ante otros fallos. */
  async exists(path: string): Promise<boolean> {
    const { data } = await this.bucket.exists(path);
    return data;
  }

  /** URL pública del objeto (el bucket es público). No hace llamadas de red. */
  publicUrl(path: string): string {
    return this.bucket.getPublicUrl(path).data.publicUrl;
  }

  /**
   * Borra objetos. Un fallo solo deja archivos huérfanos en Storage (los recoge
   * `OrphanImageSweeper`), así que se registra y no se propaga.
   */
  async remove(paths: string[]): Promise<void> {
    const { error } = await this.bucket.remove(paths);
    if (error) {
      this.logger.warn(
        `No se pudieron borrar ${paths.length} objetos: ${error.message}`
      );
    }
  }
}
