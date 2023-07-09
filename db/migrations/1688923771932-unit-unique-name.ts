import { MigrationInterface, QueryRunner } from "typeorm";

export class UnitUniqueName1688923771932 implements MigrationInterface {
    name = 'UnitUniqueName1688923771932'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "unit" DROP COLUMN "ownerType"`);
        await queryRunner.query(`ALTER TABLE "unit" ADD CONSTRAINT "UQ_5618100486bb99d78de022e5829" UNIQUE ("name")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "unit" DROP CONSTRAINT "UQ_5618100486bb99d78de022e5829"`);
        await queryRunner.query(`ALTER TABLE "unit" ADD "ownerType" character varying NOT NULL DEFAULT false`);
    }

}
