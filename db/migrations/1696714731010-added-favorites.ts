import { MigrationInterface, QueryRunner } from "typeorm";

export class AddedFavorites1696714731010 implements MigrationInterface {
    name = 'AddedFavorites1696714731010'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "favorite_shops" ("userId" uuid NOT NULL, "shopId" uuid NOT NULL, CONSTRAINT "PK_8c6fbea5f88b5183179d512aca9" PRIMARY KEY ("userId", "shopId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_a52976a168fb38c07fd6d28a37" ON "favorite_shops" ("userId") `);
        await queryRunner.query(`CREATE INDEX "IDX_ac897012701401102f71586c4c" ON "favorite_shops" ("shopId") `);
        await queryRunner.query(`ALTER TABLE "favorite_shops" ADD CONSTRAINT "FK_a52976a168fb38c07fd6d28a374" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "favorite_shops" ADD CONSTRAINT "FK_ac897012701401102f71586c4c7" FOREIGN KEY ("shopId") REFERENCES "shop"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "favorite_shops" DROP CONSTRAINT "FK_ac897012701401102f71586c4c7"`);
        await queryRunner.query(`ALTER TABLE "favorite_shops" DROP CONSTRAINT "FK_a52976a168fb38c07fd6d28a374"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_ac897012701401102f71586c4c"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_a52976a168fb38c07fd6d28a37"`);
        await queryRunner.query(`DROP TABLE "favorite_shops"`);
    }

}
