import { MigrationInterface, QueryRunner } from "typeorm";

export class GenderDefaultValue1709481234510 implements MigrationInterface {
  name = "GenderDefaultValue1709481234510";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TYPE "public"."user_gender_enum" RENAME TO "user_gender_enum_old"`);
    await queryRunner.query(`CREATE TYPE "public"."user_gender_enum" AS ENUM('NONE', 'MALE', 'FEMALE')`);
    await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "gender" TYPE "public"."user_gender_enum" USING "gender"::"text"::"public"."user_gender_enum"`);
    await queryRunner.query(`UPDATE "user" SET "gender" = 'NONE' WHERE "gender" IS NULL`);
    await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "gender" SET DEFAULT 'NONE'`);
    await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "gender" SET NOT NULL`);
    await queryRunner.query(`DROP TYPE "public"."user_gender_enum_old"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "gender" DROP NOT NULL`);
    await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "gender" DROP DEFAULT`);
    await queryRunner.query(`UPDATE "user" SET "gender" = NULL WHERE "gender" = 'NONE'`);
    await queryRunner.query(`CREATE TYPE "public"."user_gender_enum_old" AS ENUM('MALE', 'FEMALE')`);
    await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "gender" TYPE "public"."user_gender_enum_old" USING "gender"::"text"::"public"."user_gender_enum_old"`);
    await queryRunner.query(`DROP TYPE "public"."user_gender_enum"`);
    await queryRunner.query(`ALTER TYPE "public"."user_gender_enum_old" RENAME TO "user_gender_enum"`);
  }
}
