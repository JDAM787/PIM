import { isAxiosError } from 'axios';

function serverMessage(data: unknown): string | null {
  if (typeof data !== 'object' || data === null || !('message' in data)) {
    return null;
  }
  return typeof data.message === 'string' ? data.message : null;
}

/** Traduce el error del alta a un mensaje para el formulario. */
export function createErrorMessage(error: unknown): string {
  if (!isAxiosError(error)) {
    return 'No pudimos crear el producto. Intenta de nuevo.';
  }
  const status = error.response?.status;
  if (status === 403) return 'No tienes permisos para crear productos.';
  if (status === 409 || status === 404) {
    return serverMessage(error.response?.data) ?? 'Revisa los datos.';
  }
  return 'No pudimos crear el producto. Intenta de nuevo.';
}
