import { MigrationInterface, QueryRunner } from "typeorm";

export class ImproveShopCategoryRelation1693658524652 implements MigrationInterface {
    name = 'ImproveShopCategoryRelation1693658524652'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "geolocation" DROP CONSTRAINT "FK_930737eb862be8d0b2805593629"`);
        await queryRunner.query(`ALTER TABLE "geolocation" DROP CONSTRAINT "FK_8678870e71d06d7e1534f6ee9b8"`);
        await queryRunner.query(`ALTER TABLE "user" DROP CONSTRAINT "FK_93e37a8413a5745a9b52bc3c0c1"`);
        await queryRunner.query(`ALTER TABLE "geolocation" RENAME COLUMN "post_code_country" TO "post_code"`);
        await queryRunner.query(`CREATE TABLE "shop_categories_category" ("shopId" uuid NOT NULL, "categoryId" integer NOT NULL, CONSTRAINT "PK_26470b0dbe20ae38be62f7e1f68" PRIMARY KEY ("shopId", "categoryId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_55fbea2efc272a5729ea00f4b1" ON "shop_categories_category" ("shopId") `);
        await queryRunner.query(`CREATE INDEX "IDX_4b751bea4c67a173df7579ea19" ON "shop_categories_category" ("categoryId") `);
        await queryRunner.query(`ALTER TABLE "user" DROP CONSTRAINT "UQ_93e37a8413a5745a9b52bc3c0c1"`);
        await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "locationId"`);
        await queryRunner.query(`ALTER TABLE "seed" ADD "locationId" integer`);
        await queryRunner.query(`ALTER TABLE "seed" ADD CONSTRAINT "UQ_e8038c201f6998b02ea74756a38" UNIQUE ("locationId")`);
        await queryRunner.query(`ALTER TABLE "geolocation" ADD CONSTRAINT "FK_8678870e71d06d7e1534f6ee9b8" FOREIGN KEY ("shopId") REFERENCES "shop"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "geolocation" ADD CONSTRAINT "FK_930737eb862be8d0b2805593629" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "seed" ADD CONSTRAINT "FK_e8038c201f6998b02ea74756a38" FOREIGN KEY ("locationId") REFERENCES "geolocation"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "shop_categories_category" ADD CONSTRAINT "FK_55fbea2efc272a5729ea00f4b15" FOREIGN KEY ("shopId") REFERENCES "shop"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "shop_categories_category" ADD CONSTRAINT "FK_4b751bea4c67a173df7579ea191" FOREIGN KEY ("categoryId") REFERENCES "category"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "shop_categories_category" DROP CONSTRAINT "FK_4b751bea4c67a173df7579ea191"`);
        await queryRunner.query(`ALTER TABLE "shop_categories_category" DROP CONSTRAINT "FK_55fbea2efc272a5729ea00f4b15"`);
        await queryRunner.query(`ALTER TABLE "seed" DROP CONSTRAINT "FK_e8038c201f6998b02ea74756a38"`);
        await queryRunner.query(`ALTER TABLE "geolocation" DROP CONSTRAINT "FK_930737eb862be8d0b2805593629"`);
        await queryRunner.query(`ALTER TABLE "geolocation" DROP CONSTRAINT "FK_8678870e71d06d7e1534f6ee9b8"`);
        await queryRunner.query(`ALTER TABLE "seed" DROP CONSTRAINT "UQ_e8038c201f6998b02ea74756a38"`);
        await queryRunner.query(`ALTER TABLE "seed" DROP COLUMN "locationId"`);
        await queryRunner.query(`ALTER TABLE "user" ADD "locationId" integer`);
        await queryRunner.query(`ALTER TABLE "user" ADD CONSTRAINT "UQ_93e37a8413a5745a9b52bc3c0c1" UNIQUE ("locationId")`);
        await queryRunner.query(`DROP INDEX "public"."IDX_4b751bea4c67a173df7579ea19"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_55fbea2efc272a5729ea00f4b1"`);
        await queryRunner.query(`DROP TABLE "shop_categories_category"`);
        await queryRunner.query(`ALTER TABLE "geolocation" RENAME COLUMN "post_code" TO "post_code_country"`);
        await queryRunner.query(`ALTER TABLE "user" ADD CONSTRAINT "FK_93e37a8413a5745a9b52bc3c0c1" FOREIGN KEY ("locationId") REFERENCES "geolocation"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "geolocation" ADD CONSTRAINT "FK_8678870e71d06d7e1534f6ee9b8" FOREIGN KEY ("shopId") REFERENCES "shop"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "geolocation" ADD CONSTRAINT "FK_930737eb862be8d0b2805593629" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

}
