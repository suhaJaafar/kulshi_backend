import { MigrationInterface, QueryRunner } from "typeorm";

export class StateGeolocationRequire1695850907964 implements MigrationInterface {
    name = 'StateGeolocationRequire1695850907964'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "shop" DROP CONSTRAINT "FK_5496004a5b322e149011f71783d"`);
        await queryRunner.query(`ALTER TABLE "shop" DROP CONSTRAINT "UQ_5496004a5b322e149011f71783d"`);
        await queryRunner.query(`ALTER TABLE "shop" DROP COLUMN "locationId"`);
        await queryRunner.query(`ALTER TABLE "geolocation" ALTER COLUMN "state" SET NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "geolocation" ALTER COLUMN "state" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "shop" ADD "locationId" integer`);
        await queryRunner.query(`ALTER TABLE "shop" ADD CONSTRAINT "UQ_5496004a5b322e149011f71783d" UNIQUE ("locationId")`);
        await queryRunner.query(`ALTER TABLE "shop" ADD CONSTRAINT "FK_5496004a5b322e149011f71783d" FOREIGN KEY ("locationId") REFERENCES "geolocation"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

}
