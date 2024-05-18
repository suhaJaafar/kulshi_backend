import { MigrationInterface, QueryRunner } from "typeorm";

export class FaqCategory1716025081010 implements MigrationInterface {
    name = 'FaqCategory1716025081010'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "faq" DROP COLUMN "category"`);
        await queryRunner.query(`DROP TYPE "public"."faq_category_enum"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."faq_category_enum" AS ENUM('ACCOUNT', 'ORDER', 'CHAT', 'UI', 'SHOP', 'NETWORK')`);
        await queryRunner.query(`ALTER TABLE "faq" ADD "category" "public"."faq_category_enum" NOT NULL`);
    }

}
