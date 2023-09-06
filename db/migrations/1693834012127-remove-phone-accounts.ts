import { MigrationInterface, QueryRunner } from "typeorm";

export class RemovePhoneAccounts1693834012127 implements MigrationInterface {
  name = 'RemovePhoneAccounts1693834012127'

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "phone_account" DROP CONSTRAINT "UQ_fc9c71daa1bba22cdfec7e12ec7"`);
    await queryRunner.query(`ALTER TABLE "phone_account" DROP CONSTRAINT "UQ_e2a58526c18f21dc8183b8a005d"`);
    await queryRunner.query(`DROP TABLE "phone_account"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE "phone_account" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "phoneVerified" TIMESTAMP NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_d723d65a993dc9bfecd91792420" PRIMARY KEY ("id"))`);
    await queryRunner.query(`ALTER TABLE "phone_account" ADD "phoneNumber" character varying NOT NULL`);
    await queryRunner.query(`ALTER TABLE "phone_account" ADD "countryCode" integer NOT NULL`);
    await queryRunner.query(`ALTER TABLE "phone_account" ADD CONSTRAINT "UQ_fc9c71daa1bba22cdfec7e12ec7" UNIQUE ("countryCode", "phoneNumber")`);
    await queryRunner.query(`ALTER TABLE "phone_account" ADD CONSTRAINT "UQ_e2a58526c18f21dc8183b8a005d" UNIQUE ("userId")`);
    await queryRunner.query(`ALTER TABLE "phone_account" ADD CONSTRAINT "FK_e2a58526c18f21dc8183b8a005d" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
  }
}
