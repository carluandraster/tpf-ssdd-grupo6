import { UserEntity } from '../entities/user.entity';

export interface CreateUserInput {
  email: string;
  name: string;
  phone: string | null;
  passwordHash: string;
}

export interface IUserRepository {
  findById(id: string): Promise<UserEntity | null>;
  findByEmail(email: string): Promise<UserEntity | null>;
  create(input: CreateUserInput): Promise<UserEntity>;
}
