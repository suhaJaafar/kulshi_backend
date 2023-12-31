import { MigrationInterface, QueryRunner } from "typeorm";

export class StringPostcode1704055829689 implements MigrationInterface {
    name = 'StringPostcode1704055829689'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "geolocation" DROP COLUMN "postCode"`);
        await queryRunner.query(`ALTER TABLE "geolocation" ADD "postCode" character varying`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "geolocation" DROP COLUMN "postCode"`);
        await queryRunner.query(`ALTER TABLE "geolocation" ADD "postCode" integer`);
    }

}
