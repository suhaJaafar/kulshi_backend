import { MigrationInterface, QueryRunner } from "typeorm";

export class AddedFaq1694043035997 implements MigrationInterface {
    name = 'AddedFaq1694043035997'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."faq_category_enum" AS ENUM('ACCOUNT', 'ORDER', 'CHAT', 'UI', 'SHOP', 'NETWORK')`);
        await queryRunner.query(`CREATE TABLE "faq" ("id" SERIAL NOT NULL, "question" character varying NOT NULL, "answer" character varying NOT NULL, "category" "public"."faq_category_enum" NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_d6f5a52b1a96dd8d0591f9fbc47" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "faq"`);
        await queryRunner.query(`DROP TYPE "public"."faq_category_enum"`);
    }

}
