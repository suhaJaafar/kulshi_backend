import { MigrationInterface, QueryRunner } from "typeorm";

export class AddedView1697625808049 implements MigrationInterface {
    name = 'AddedView1697625808049'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "view" ("id" SERIAL NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "shopId" uuid, "serviceId" integer, "bundleId" integer, "categoryId" integer, CONSTRAINT "PK_86cfb9e426c77d60b900fe2b543" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "idx_shop_views" ON "view" ("shopId") `);
        await queryRunner.query(`CREATE INDEX "idx_service_views" ON "view" ("serviceId") `);
        await queryRunner.query(`CREATE INDEX "idx_bundle_views" ON "view" ("bundleId") `);
        await queryRunner.query(`CREATE INDEX "idx_category_views" ON "view" ("categoryId") `);
        await queryRunner.query(`ALTER TABLE "view" ADD CONSTRAINT "FK_5f6f3f504da21492cc96fd1aa82" FOREIGN KEY ("shopId") REFERENCES "shop"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "view" ADD CONSTRAINT "FK_6b9483b1ea1693281861ad325bb" FOREIGN KEY ("serviceId") REFERENCES "service"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "view" ADD CONSTRAINT "FK_214f10dcca663c5d988bf2daeec" FOREIGN KEY ("bundleId") REFERENCES "bundle"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "view" ADD CONSTRAINT "FK_8fa5d6e80207653f14f88ed23fc" FOREIGN KEY ("categoryId") REFERENCES "category"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "view" DROP CONSTRAINT "FK_8fa5d6e80207653f14f88ed23fc"`);
        await queryRunner.query(`ALTER TABLE "view" DROP CONSTRAINT "FK_214f10dcca663c5d988bf2daeec"`);
        await queryRunner.query(`ALTER TABLE "view" DROP CONSTRAINT "FK_6b9483b1ea1693281861ad325bb"`);
        await queryRunner.query(`ALTER TABLE "view" DROP CONSTRAINT "FK_5f6f3f504da21492cc96fd1aa82"`);
        await queryRunner.query(`DROP INDEX "public"."idx_category_views"`);
        await queryRunner.query(`DROP INDEX "public"."idx_bundle_views"`);
        await queryRunner.query(`DROP INDEX "public"."idx_service_views"`);
        await queryRunner.query(`DROP INDEX "public"."idx_shop_views"`);
        await queryRunner.query(`DROP TABLE "view"`);
    }

}
