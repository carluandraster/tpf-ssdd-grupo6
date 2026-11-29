import { PairingCodeEntity } from '../entities/pairing-code.entity';

export interface CreatePairingCodeRecordInput {
  userId: string;
  code: string;
  label: string | null;
  expiresAt: Date;
}

export interface IPairingCodeRepository {
  create(input: CreatePairingCodeRecordInput): Promise<PairingCodeEntity>;
  findActiveByUser(userId: string, now: Date): Promise<PairingCodeEntity[]>;
  findUserIdsCoveringDeviceTime(deviceCreatedAt: Date, skewMs: number): Promise<string[]>;
}
