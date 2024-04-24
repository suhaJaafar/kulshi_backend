import { MigrationInterface, QueryRunner } from "typeorm";

export class AddedSoftdeletedUser1705171384782 implements MigrationInterface {
    name = 'AddedSoftdeletedUser1705171384782'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "image" ADD "deletedAt" TIMESTAMP`);
        await queryRunner.query(`ALTER TABLE "user" ADD "deletedAt" TIMESTAMP`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "deletedAt"`);
        await queryRunner.query(`ALTER TABLE "image" DROP COLUMN "deletedAt"`);
    }

}
