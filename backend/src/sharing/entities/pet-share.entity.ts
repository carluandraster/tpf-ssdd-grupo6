import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { UserEntity } from '../../auth/entities/user.entity';
import { ShareablePetRole } from '../../common/enums/pet-role.enum';
import { PetEntity } from '../../pets/entities/pet.entity';

@Entity('pet_shares')
export class PetShareEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index('idx_pet_shares_pet_id')
  @Column({ name: 'pet_id', type: 'uuid' })
  petId!: string;

  @ManyToOne(() => PetEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'pet_id' })
  pet?: PetEntity;

  @Index('idx_pet_shares_user_id')
  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  @ManyToOne(() => UserEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user?: UserEntity;

  @Column({ type: 'varchar', length: 20 })
  role!: ShareablePetRole;

  @Column({ name: 'expires_at', type: 'timestamptz', nullable: true })
  expiresAt!: Date | null;

  @Column({ type: 'boolean', default: false })
  revoked!: boolean;

  @Column({ name: 'revoked_at', type: 'timestamptz', nullable: true })
  revokedAt!: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;

  isActiveAt(now: Date = new Date()): boolean {
    if (this.revoked) {
      return false;
    }
    if (this.expiresAt !== null && this.expiresAt.getTime() <= now.getTime()) {
      return false;
    }
    return true;
  }
}
