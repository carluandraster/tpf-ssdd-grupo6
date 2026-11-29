import { api } from './api';
import type { Page, Pet } from './types';

const ACCESSIBLE_PAGE_SIZE = 100;

export async function loadOwnedPets(
  path: string,
  token: string,
  options: RequestInit,
): Promise<Pet[]> {
  const owned = new Map<string, Pet>();
  let lastPage = 1;
  for (let page = 1; page <= lastPage; page++) {
    options.signal?.throwIfAborted();
    const { data, meta } = await api<Page<Pet>>(
      `${path}?page=${page}&limit=${ACCESSIBLE_PAGE_SIZE}`,
      token,
      options,
    );
    if (
      !meta ||
      meta.page !== page ||
      !Number.isInteger(meta.limit) ||
      meta.limit < 1 ||
      meta.limit > ACCESSIBLE_PAGE_SIZE ||
      !Number.isSafeInteger(meta.total) ||
      meta.total < 0
    ) {
      throw new Error('No pudimos leer la paginación de tus mascotas. Volvé a intentar.');
    }
    lastPage = Math.ceil(meta.total / meta.limit);
    for (const pet of data) {
      if (pet.role === 'owner') owned.set(pet.id, pet);
    }
  }
  return [...owned.values()];
}
