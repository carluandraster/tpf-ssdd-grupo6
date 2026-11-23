import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1700000000000 implements MigrationInterface {
  name = 'InitialSchema1700000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "users" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "email" varchar(255) NOT NULL,
        "name" varchar(120) NOT NULL,
        "phone" varchar(40),
        "password_hash" varchar(255) NOT NULL,
        "active" boolean NOT NULL DEFAULT true,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "pk_users" PRIMARY KEY ("id"),
        CONSTRAINT "uq_users_email" UNIQUE ("email")
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "pets" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "owner_id" uuid NOT NULL,
        "name" varchar(120) NOT NULL,
        "species" varchar(50) NOT NULL,
        "breed" varchar(120),
        "birth_date" varchar(32),
        "photo_url" text,
        "device_id" varchar(128),
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "pk_pets" PRIMARY KEY ("id"),
        CONSTRAINT "uq_pets_device_id" UNIQUE ("device_id"),
        CONSTRAINT "fk_pets_owner" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE CASCADE
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_pets_owner_id" ON "pets" ("owner_id");
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "pet_shares" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "pet_id" uuid NOT NULL,
        "user_id" uuid NOT NULL,
        "role" varchar(20) NOT NULL,
        "expires_at" timestamptz,
        "revoked" boolean NOT NULL DEFAULT false,
        "revoked_at" timestamptz,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "pk_pet_shares" PRIMARY KEY ("id"),
        CONSTRAINT "chk_pet_shares_role" CHECK ("role" IN ('caregiver', 'viewer')),
        CONSTRAINT "fk_pet_shares_pet" FOREIGN KEY ("pet_id") REFERENCES "pets"("id") ON DELETE CASCADE,
        CONSTRAINT "fk_pet_shares_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_pet_shares_pet_id" ON "pet_shares" ("pet_id");
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_pet_shares_user_id" ON "pet_shares" ("user_id");
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "uq_pet_shares_active_pet_user"
      ON "pet_shares" ("pet_id", "user_id")
      WHERE "revoked" = false;
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "pairing_codes" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "user_id" uuid NOT NULL,
        "code" varchar(64) NOT NULL,
        "label" varchar(120),
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "expires_at" timestamptz NOT NULL,
        CONSTRAINT "pk_pairing_codes" PRIMARY KEY ("id"),
        CONSTRAINT "fk_pairing_codes_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_pairing_codes_user_id" ON "pairing_codes" ("user_id");
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_pairing_codes_expires_at" ON "pairing_codes" ("expires_at");
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "pairing_codes";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "pet_shares";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "pets";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "users";`);
  }
}
