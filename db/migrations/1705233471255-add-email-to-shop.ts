import { MigrationInterface, QueryRunner } from "typeorm";

export class AddEmailToShop1705233471255 implements MigrationInterface {
    name = 'AddEmailToShop1705233471255'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "shop" ADD "email" character varying`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "shop" DROP COLUMN "email"`);
    }

}
