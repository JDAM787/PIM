import { isAxiosError } from 'axios';

const GENERIC = 'No pudimos crear el producto. Intenta de nuevo.';

/** Estados en los que el server explica qué falló y vale la pena mostrarlo. */
const EXPLAINED_STATUSES = new Set([400, 404, 409]);

/** `message` de Nest: texto, o lista de textos cuando falla la validación del DTO. */
function serverMessage(data: unknown): string | null {
  if (typeof data !== 'object' || data === null || !('message' in data)) {
    return null;
  }
  const { message } = data;
  if (typeof message === 'string') return message;
  if (!Array.isArray(message)) return null;
  const texts = message.filter(
    (item): item is string => typeof item === 'string'
  );
  return texts.length > 0 ? texts.join('. ') : null;
}

/** Traduce el error del alta a un mensaje para el formulario. */
export function createErrorMessage(error: unknown): string {
  if (!isAxiosError(error)) return GENERIC;
  const status = error.response?.status;
  if (status === 403) return 'No tienes permisos para crear productos.';
  if (status === undefined || !EXPLAINED_STATUSES.has(status)) return GENERIC;
  return serverMessage(error.response?.data) ?? GENERIC;
}
