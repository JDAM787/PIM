import { BadRequestException } from '@nestjs/common';
import { isUUID } from 'class-validator';

/** Posición de keyset: valor de la columna de orden + id como desempate. */
export interface ProductCursor {
  key: string;
  id: string;
}

export function encodeCursor(cursor: ProductCursor): string {
  return Buffer.from(JSON.stringify([cursor.key, cursor.id])).toString(
    'base64url'
  );
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export function decodeCursor(raw: string): ProductCursor {
  const value = parseJson(Buffer.from(raw, 'base64url').toString('utf8'));
  if (
    !Array.isArray(value) ||
    typeof value[0] !== 'string' ||
    typeof value[1] !== 'string' ||
    !isUUID(value[1])
  ) {
    throw new BadRequestException('Cursor inválido');
  }
  return { key: value[0], id: value[1] };
}
