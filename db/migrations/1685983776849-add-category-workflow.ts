import { MigrationInterface, QueryRunner } from "typeorm";

export class AddCategoryWorkflow1685983776849 implements MigrationInterface {
    name = 'AddCategoryWorkflow1685983776849'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "image" ADD "alt" character varying`);
        await queryRunner.query(`ALTER TABLE "image" ADD "publicId" character varying`);
        await queryRunner.query(`ALTER TABLE "image" ADD "ownerType" character varying NOT NULL`);
        await queryRunner.query(`ALTER TABLE "image" ADD "keywords" text`);
        await queryRunner.query(`ALTER TABLE "category" ADD "keywords" text`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "category" DROP COLUMN "keywords"`);
        await queryRunner.query(`ALTER TABLE "image" DROP COLUMN "keywords"`);
        await queryRunner.query(`ALTER TABLE "image" DROP COLUMN "ownerType"`);
        await queryRunner.query(`ALTER TABLE "image" DROP COLUMN "publicId"`);
        await queryRunner.query(`ALTER TABLE "image" DROP COLUMN "alt"`);
    }

}
