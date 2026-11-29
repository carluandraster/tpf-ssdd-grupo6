import { Repository } from 'typeorm';
import { ShareablePetRole } from '../../common/enums/pet-role.enum';
import { PetShareEntity } from '../entities/pet-share.entity';
import { TypeOrmSharingRepository } from './typeorm-sharing.repository';

describe('TypeOrmSharingRepository', () => {
  const shareId = '99999999-9999-4999-8999-999999999999';
  const petId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
  const input = { role: ShareablePetRole.VIEWER, expiresAt: null };

  it('edita solo un permiso que sigue sin revocar', async () => {
    const share = Object.assign(new PetShareEntity(), { id: shareId, petId, ...input });
    const repo = {
      update: jest.fn().mockResolvedValue({ affected: 1 }),
      findOne: jest.fn().mockResolvedValue(share),
    };
    const sharing = new TypeOrmSharingRepository(repo as unknown as Repository<PetShareEntity>);

    await expect(sharing.updateIfNotRevoked(shareId, petId, input)).resolves.toBe(share);
    expect(repo.update).toHaveBeenCalledWith(
      { id: shareId, petId, revoked: false },
      input,
    );
    expect(repo.findOne).toHaveBeenCalledWith({
      where: { id: shareId },
      relations: { user: true },
    });
  });

  it('no vuelve a guardar un permiso revocado durante la edición', async () => {
    const repo = {
      update: jest.fn().mockResolvedValue({ affected: 0 }),
      findOne: jest.fn(),
    };
    const sharing = new TypeOrmSharingRepository(repo as unknown as Repository<PetShareEntity>);

    await expect(sharing.updateIfNotRevoked(shareId, petId, input)).resolves.toBeNull();
    expect(repo.update).toHaveBeenCalledWith(
      { id: shareId, petId, revoked: false },
      input,
    );
    expect(repo.findOne).not.toHaveBeenCalled();
  });
});
