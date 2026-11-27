export type Role = 'owner' | 'caregiver' | 'viewer';
export type User = { id: string; name: string; email: string; phone?: string | null };
export type AuthToken = { accessToken: string; expiresIn: number; tokenType: 'Bearer' };
export type Pet = {
  id: string;
  name: string;
  species: string;
  breed?: string | null;
  birthDate?: string | null;
  photoUrl?: string | null;
  deviceId: string | null;
  createdAt: string;
  updatedAt: string;
  role?: Role;
  expiresAt?: string | null;
  ownerName?: string;
  ownerEmail?: string;
};
export type Page<T> = { data: T[]; meta?: { page: number; limit: number; total: number } };
export type Device = {
  deviceId: string;
  name: string;
  online: boolean;
  lastSeenAt: string | null;
  petId: string | null;
};
export type Share = {
  id: string;
  petId: string;
  userId: string;
  userName?: string;
  userEmail: string;
  role: 'caregiver' | 'viewer';
  expiresAt: string | null;
};
export type Capabilities = { apiVersion: string; variants: string[] };
export const roleLabel: Record<Role, string> = {
  owner: 'Propietario',
  caregiver: 'Cuidador',
  viewer: 'Solo lectura',
};
export const speciesLabel: Record<string, string> = {
  dog: 'Perro',
  cat: 'Gato',
  other: 'Otra especie',
};
