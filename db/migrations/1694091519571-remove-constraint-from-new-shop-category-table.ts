import { MigrationInterface, QueryRunner } from "typeorm";

export class RemoveConstraintFromNewShopCategoryTable1694091519571 implements MigrationInterface {
    name = 'RemoveConstraintFromNewShopCategoryTable1694091519571'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "shop_categories_category" DROP CONSTRAINT "FK_55fbea2efc272a5729ea00f4b15"`);
        await queryRunner.query(`ALTER TABLE "shop_categories_category" ADD CONSTRAINT "FK_55fbea2efc272a5729ea00f4b15" FOREIGN KEY ("shopId") REFERENCES "shop"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "shop_categories_category" DROP CONSTRAINT "FK_55fbea2efc272a5729ea00f4b15"`);
        await queryRunner.query(`ALTER TABLE "shop_categories_category" ADD CONSTRAINT "FK_55fbea2efc272a5729ea00f4b15" FOREIGN KEY ("shopId") REFERENCES "shop"("id") ON DELETE SET NULL ON UPDATE CASCADE`);
    }

}
