import { MigrationInterface, QueryRunner } from "typeorm";

export class AddedPostgis1698273974227 implements MigrationInterface {
    name = 'AddedPostgis1698273974227'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "geolocation" DROP COLUMN "lat"`);
        await queryRunner.query(`ALTER TABLE "geolocation" DROP COLUMN "lng"`);
        await queryRunner.query(`ALTER TABLE "shop_request" DROP COLUMN "lat"`);
        await queryRunner.query(`ALTER TABLE "shop_request" DROP COLUMN "lng"`);
        await queryRunner.query(`ALTER TABLE "geolocation" ADD "coordinates" geography(Point,4326) NOT NULL`);
        await queryRunner.query(`ALTER TABLE "shop_request" ADD "coordinates" geography(Point,4326) NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "shop_request" DROP COLUMN "coordinates"`);
        await queryRunner.query(`ALTER TABLE "geolocation" DROP COLUMN "coordinates"`);
        await queryRunner.query(`ALTER TABLE "shop_request" ADD "lng" numeric(11,8) NOT NULL`);
        await queryRunner.query(`ALTER TABLE "shop_request" ADD "lat" numeric(10,8) NOT NULL`);
        await queryRunner.query(`ALTER TABLE "geolocation" ADD "lng" numeric(10,6) NOT NULL`);
        await queryRunner.query(`ALTER TABLE "geolocation" ADD "lat" numeric(10,6) NOT NULL`);
    }

}
