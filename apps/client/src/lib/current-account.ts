import type { AccountSummaryDto } from '@pim/dtos';

import { api } from './api';
import { getSupabase } from './supabase';

let cached: { userId: string; accountId: Promise<string> } | null = null;

async function fetchFirstAccountId(): Promise<string> {
  const { data } = await api.get<AccountSummaryDto[]>('/accounts');
  const [first] = data;
  if (!first) {
    throw new Error('El usuario no pertenece a ninguna cuenta');
  }
  return first.id;
}

/**
 * Cuenta activa del usuario con sesión: por ahora la primera de la que es
 * miembro. Se cachea por usuario y se descarta si la petición falla.
 */
export async function getCurrentAccountId(): Promise<string> {
  const { data } = await getSupabase().auth.getSession();
  const userId = data.session?.user.id;
  if (!userId) {
    throw new Error('No hay sesión iniciada');
  }
  if (cached?.userId !== userId) {
    const accountId = fetchFirstAccountId().catch((error: unknown) => {
      cached = null;
      throw error;
    });
    cached = { userId, accountId };
  }
  return cached.accountId;
}
