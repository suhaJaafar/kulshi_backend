import { MigrationInterface, QueryRunner } from "typeorm";

export class SwitchLocationToGeography1709480060015 implements MigrationInterface {
    name = 'SwitchLocationToGeography1709480060015'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "geolocation" ALTER COLUMN "point" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "shop_request" ALTER COLUMN "point" DROP DEFAULT`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "shop_request" ALTER COLUMN "point" SET DEFAULT st_geogfromtext('POINT(0 0)')`);
        await queryRunner.query(`ALTER TABLE "geolocation" ALTER COLUMN "point" SET DEFAULT st_geogfromtext('POINT(0 0)')`);
    }

}
