import { MigrationInterface, QueryRunner } from "typeorm";

export class FixServiceShopRelation1689007362360 implements MigrationInterface {
    name = 'FixServiceShopRelation1689007362360'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "shop" DROP CONSTRAINT "FK_bef30ccf510b6ac6f90d6aa8ca7"`);
        await queryRunner.query(`ALTER TABLE "shop" DROP COLUMN "servicesId"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "shop" ADD "servicesId" integer`);
        await queryRunner.query(`ALTER TABLE "shop" ADD CONSTRAINT "FK_bef30ccf510b6ac6f90d6aa8ca7" FOREIGN KEY ("servicesId") REFERENCES "service"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

}
