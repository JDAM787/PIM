import { QueryFailedError } from 'typeorm';

const UNIQUE_VIOLATION = '23505';

/** Postgres rechazó la escritura por un índice único (p. ej. SKU o nombre repetido). */
export function isUniqueViolation(error: unknown): boolean {
  if (!(error instanceof QueryFailedError)) return false;
  const driverError: unknown = error.driverError;
  return (
    typeof driverError === 'object' &&
    driverError !== null &&
    'code' in driverError &&
    driverError.code === UNIQUE_VIOLATION
  );
}
