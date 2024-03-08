import { MigrationInterface, QueryRunner } from "typeorm";

export class UniqueOpeningHours1704893788987 implements MigrationInterface {
  name = "UniqueOpeningHours1704893788987";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "opening_hour" ADD CONSTRAINT "UQ_b5d38bdf4f08aa4bbd459f43085" UNIQUE ("day", "shopId")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "opening_hour" DROP CONSTRAINT "UQ_b5d38bdf4f08aa4bbd459f43085"`,
    );
  }
}
