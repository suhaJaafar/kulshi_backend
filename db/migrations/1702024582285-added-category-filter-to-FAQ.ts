import { MigrationInterface, QueryRunner } from "typeorm";

export class AddedCategoryFilterToFAQ1702024582285 implements MigrationInterface {
    name = 'AddedCategoryFilterToFAQ1702024582285'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "faq" RENAME COLUMN "category" TO "categoryId"`);
        await queryRunner.query(`ALTER TYPE "public"."faq_category_enum" RENAME TO "faq_categoryid_enum"`);
        await queryRunner.query(`ALTER TABLE "category" ADD "usedFor" character varying NOT NULL DEFAULT 'SHOP'`);
        await queryRunner.query(`ALTER TABLE "faq" DROP COLUMN "categoryId"`);
        await queryRunner.query(`ALTER TABLE "faq" ADD "categoryId" integer`);
        await queryRunner.query(`ALTER TABLE "faq" ADD CONSTRAINT "FK_89ec0666829fad019cdf0dcac22" FOREIGN KEY ("categoryId") REFERENCES "category"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "faq" DROP CONSTRAINT "FK_89ec0666829fad019cdf0dcac22"`);
        await queryRunner.query(`ALTER TABLE "faq" DROP COLUMN "categoryId"`);
        await queryRunner.query(`ALTER TABLE "faq" ADD "categoryId" "public"."faq_categoryid_enum" NOT NULL`);
        await queryRunner.query(`ALTER TABLE "category" DROP COLUMN "usedFor"`);
        await queryRunner.query(`ALTER TYPE "public"."faq_categoryid_enum" RENAME TO "faq_category_enum"`);
        await queryRunner.query(`ALTER TABLE "faq" RENAME COLUMN "categoryId" TO "category"`);
    }

}
