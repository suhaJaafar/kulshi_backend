import { MigrationInterface, QueryRunner } from "typeorm";

export class AddedViewCount1716034492220 implements MigrationInterface {
    name = 'AddedViewCount1716034492220'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "shop" ADD "viewCount" integer NOT NULL DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "category" ADD "viewCount" integer NOT NULL DEFAULT '0'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "category" DROP COLUMN "viewCount"`);
        await queryRunner.query(`ALTER TABLE "shop" DROP COLUMN "viewCount"`);
    }

}
