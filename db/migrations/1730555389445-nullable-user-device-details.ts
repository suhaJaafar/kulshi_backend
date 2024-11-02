import { MigrationInterface, QueryRunner } from "typeorm";

export class NullableUserDeviceDetails1730555389445 implements MigrationInterface {
  name = "NullableUserDeviceDetails1730555389445";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Alter columns to drop NOT NULL constraint
    await queryRunner.query(`ALTER TABLE "user_device" ALTER COLUMN "deviceModel" DROP NOT NULL`);
    await queryRunner.query(`ALTER TABLE "user_device" ALTER COLUMN "version" DROP NOT NULL`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Set NULL values to empty string
    await queryRunner.query(`UPDATE "user_device" SET "deviceModel" = '' WHERE "deviceModel" IS NULL`);
    await queryRunner.query(`UPDATE "user_device" SET "version" = '' WHERE "version" IS NULL`);

    // Revert columns to NOT NULL
    await queryRunner.query(`ALTER TABLE "user_device" ALTER COLUMN "version" SET NOT NULL`);
    await queryRunner.query(`ALTER TABLE "user_device" ALTER COLUMN "deviceModel" SET NOT NULL`);
  }
}
