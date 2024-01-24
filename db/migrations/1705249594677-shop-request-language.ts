import { MigrationInterface, QueryRunner } from "typeorm";

export class ShopRequestLanguage1705249594677 implements MigrationInterface {
    name = 'ShopRequestLanguage1705249594677'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "shop_request" ADD "language" character varying`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "shop_request" DROP COLUMN "language"`);
    }

}
