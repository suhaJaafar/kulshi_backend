import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdatePhoneUniqueParams1705235362037
  implements MigrationInterface
{
  name = "UpdatePhoneUniqueParams1705235362037";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "phone_number"
        DROP CONSTRAINT "UQ_0dd43efe9fd9168f802124d7a1a"`);
    await queryRunner.query(`ALTER TABLE "phone_number"
        ADD CONSTRAINT "UQ_6ee89623971ef9d929f7243b32c" UNIQUE NULLS NOT DISTINCT ("userId", "shopId", "countryCode", "phoneNumber")`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "phone_number"
        DROP CONSTRAINT "UQ_6ee89623971ef9d929f7243b32c"`);
    await queryRunner.query(`ALTER TABLE "phone_number"
        ADD CONSTRAINT "UQ_0dd43efe9fd9168f802124d7a1a" UNIQUE ("countryCode", "phoneNumber")`);
  }
}
