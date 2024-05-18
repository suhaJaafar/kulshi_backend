import { MigrationInterface, QueryRunner } from "typeorm";

export class AddedCategoryFilterToFaq1702152174771 implements MigrationInterface {
  name = "AddedCategoryFilterToFaq1702152174771";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "faq" DROP COLUMN "category"`);
    await queryRunner.query(`DROP TYPE "public"."faq_category_enum"`);
    await queryRunner.query(`ALTER TABLE "faq" ADD "categoryId" integer`);
    await queryRunner.query(`ALTER TABLE "category" ADD "usedFor" character varying NOT NULL DEFAULT 'SHOP'`);
    await queryRunner.query(`ALTER TABLE "faq" ADD CONSTRAINT "FK_89ec0666829fad019cdf0dcac22" FOREIGN KEY ("categoryId") REFERENCES "category"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TYPE "public"."faq_category_enum" AS ENUM('ACCOUNT', 'ORDER', 'CHAT', 'UI', 'SHOP', 'NETWORK')`);
    await queryRunner.query(`ALTER TABLE "faq" ADD "category" "public"."faq_category_enum" NOT NULL`);
    await queryRunner.query(`ALTER TABLE "faq" DROP CONSTRAINT "FK_89ec0666829fad019cdf0dcac22"`);
    await queryRunner.query(`ALTER TABLE "category" DROP COLUMN "usedFor"`);
    await queryRunner.query(`ALTER TABLE "faq" DROP COLUMN "categoryId"`);
  }
}
