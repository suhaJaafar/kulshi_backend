import { MigrationInterface, QueryRunner } from "typeorm";

export class AddedViews1696761670757 implements MigrationInterface {
    name = 'AddedViews1696761670757'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "view" ADD "bundleId" integer`);
        await queryRunner.query(`ALTER TABLE "view" ADD "categoryId" integer`);
        await queryRunner.query(`ALTER TABLE "view" ADD CONSTRAINT "FK_214f10dcca663c5d988bf2daeec" FOREIGN KEY ("bundleId") REFERENCES "bundle"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "view" ADD CONSTRAINT "FK_8fa5d6e80207653f14f88ed23fc" FOREIGN KEY ("categoryId") REFERENCES "category"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "view" DROP CONSTRAINT "FK_8fa5d6e80207653f14f88ed23fc"`);
        await queryRunner.query(`ALTER TABLE "view" DROP CONSTRAINT "FK_214f10dcca663c5d988bf2daeec"`);
        await queryRunner.query(`ALTER TABLE "view" DROP COLUMN "categoryId"`);
        await queryRunner.query(`ALTER TABLE "view" DROP COLUMN "bundleId"`);
    }

}
