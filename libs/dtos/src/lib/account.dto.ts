/** Cuenta (espacio de trabajo) de la que el usuario es miembro. GET /api/accounts. */
export interface AccountSummaryDto {
  id: string;
  name: string;
  role: 'owner' | 'admin' | 'editor' | 'viewer';
  createdAt: string;
}
