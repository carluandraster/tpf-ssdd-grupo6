import { FindOperator, Repository } from 'typeorm';
import { PairingCodeEntity } from '../entities/pairing-code.entity';
import { TypeOrmPairingCodeRepository } from './typeorm-pairing-code.repository';

describe('TypeOrmPairingCodeRepository', () => {
  it('incluye códigos de otros usuarios que vencieron después de aparecer el dispositivo', async () => {
    const deviceCreatedAt = new Date('2026-11-29T12:00:00.000Z');
    const repo = {
      find: jest.fn().mockResolvedValue([
        { userId: 'owner' },
        { userId: 'owner' },
        { userId: 'other' },
      ]),
    };
    const pairing = new TypeOrmPairingCodeRepository(
      repo as unknown as Repository<PairingCodeEntity>,
    );

    await expect(pairing.findUserIdsCoveringDeviceTime(deviceCreatedAt, 30_000))
      .resolves.toEqual(['owner', 'other']);

    const where = repo.find.mock.calls[0][0].where;
    expect((where.createdAt as FindOperator<Date>).value).toEqual(
      new Date(deviceCreatedAt.getTime() + 30_000),
    );
    expect((where.expiresAt as FindOperator<Date>).value).toEqual(deviceCreatedAt);
  });
});
