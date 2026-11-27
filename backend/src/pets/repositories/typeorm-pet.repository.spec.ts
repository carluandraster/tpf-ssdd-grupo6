import { DataSource, QueryResult } from 'typeorm';
import { UserEntity } from '../../auth/entities/user.entity';
import { PetShareEntity } from '../../sharing/entities/pet-share.entity';
import { PetEntity } from '../entities/pet.entity';
import { TypeOrmPetRepository } from './typeorm-pet.repository';

describe('TypeOrmPetRepository: paginación real del QueryBuilder', () => {
  it('genera el SELECT paginado con joins sin perder el rol ni el orden estable', async () => {
    const source = new DataSource({
      type: 'postgres',
      entities: [UserEntity, PetEntity, PetShareEntity],
    });
    // Solo carga metadatos; no abre una conexión ni necesita credenciales.
    await (source as unknown as { buildMetadatas(): Promise<void> }).buildMetadatas();
    const runner = source.createQueryRunner();
    const petId = '00000000-0000-4000-8000-000000000001';
    const userId = '00000000-0000-4000-8000-000000000002';
    const ownerId = '00000000-0000-4000-8000-000000000003';
    const createdAt = new Date('2026-11-27T10:00:00Z');
    const statements: string[] = [];
    jest.spyOn(runner, 'query').mockImplementation(async (sql: string) => {
      statements.push(sql);
      const result = new QueryResult();
      result.records = sql.includes('COUNT(')
        ? [{ cnt: '1' }]
        : sql.includes('distinctAlias')
          ? [{ ids_pet_id: petId, pet_created_at: createdAt, pet_id: petId }]
          : [
              {
                pet_id: petId,
                pet_owner_id: ownerId,
                pet_name: 'Luna',
                pet_species: 'dog',
                pet_breed: null,
                pet_birth_date: null,
                pet_photo_url: null,
                pet_device_id: null,
                pet_created_at: createdAt,
                pet_updated_at: createdAt,
                share_role: 'caregiver',
              },
            ];
      return result;
    });
    jest.spyOn(runner, 'release').mockResolvedValue();
    jest.spyOn(source, 'createQueryRunner').mockReturnValue(runner);

    const repository = new TypeOrmPetRepository(source.getRepository(PetEntity));
    const result = await repository.findAccessibleByUser(userId, 1, 8, createdAt);

    expect(result.total).toBe(1);
    expect(result.items[0].pet.id).toBe(petId);
    expect(result.items[0].role).toBe('caregiver');
    const paginated = statements.find((sql) => sql.includes('distinctAlias'));
    expect(paginated).toContain('"pet_created_at" DESC');
    expect(paginated).toContain('"pet_id" DESC');
    expect(paginated).toContain('LIMIT 8');
  });
});
