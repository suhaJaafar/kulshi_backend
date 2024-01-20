import { MigrationInterface, QueryRunner } from "typeorm";

export class ServicePriceTo1705608156294 implements MigrationInterface {
    name = 'ServicePriceTo1705608156294'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "service" ADD "priceTo" integer`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "service" DROP COLUMN "priceTo"`);
    }

}
