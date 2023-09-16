import { MigrationInterface, QueryRunner } from "typeorm";

export class RemoveOldTable1694091781939 implements MigrationInterface {
  name = 'RemoveOldTable1694091781939'

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "category_shops_shop" DROP CONSTRAINT IF EXISTS "FK_078cc85ee21a64f4544784cfb37"`);
    await queryRunner.query(`ALTER TABLE "category_shops_shop" DROP CONSTRAINT IF EXISTS "FK_1537e7e7cf9374b2710152f3d75"`);
    await queryRunner.query(`DROP TABLE "category_shops_shop"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE "category_shops_shop" ("categoryId" integer NOT NULL, "shopId" uuid NOT NULL, CONSTRAINT "PK_d8b85f492de74ce706ef7bd60fb" PRIMARY KEY ("categoryId", "shopId"))`);
    await queryRunner.query(`CREATE INDEX "IDX_1537e7e7cf9374b2710152f3d7" ON "category_shops_shop" ("categoryId") `);
    await queryRunner.query(`CREATE INDEX "IDX_078cc85ee21a64f4544784cfb3" ON "category_shops_shop" ("shopId") `);
    await queryRunner.query(`ALTER TABLE "category_shops_shop" ADD CONSTRAINT "FK_1537e7e7cf9374b2710152f3d75" FOREIGN KEY ("categoryId") REFERENCES "category"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
    await queryRunner.query(`ALTER TABLE "category_shops_shop" ADD CONSTRAINT "FK_078cc85ee21a64f4544784cfb37" FOREIGN KEY ("shopId") REFERENCES "shop"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
  }
}
