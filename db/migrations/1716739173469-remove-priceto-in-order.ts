import { MigrationInterface, QueryRunner } from "typeorm";

export class RemovePricetoInOrder1716739173469 implements MigrationInterface {
    name = 'RemovePricetoInOrder1716739173469'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "order" DROP COLUMN IF EXISTS "totalPriceTo"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "order" ADD "totalPriceTo" integer`);
    }

}
