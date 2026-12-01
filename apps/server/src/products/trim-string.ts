import type { TransformFnParams } from 'class-transformer';

/** Quita espacios al inicio y al final antes de validar; deja pasar lo que no es texto. */
export function trimString({ value }: TransformFnParams): unknown {
  return typeof value === 'string' ? value.trim() : value;
}
