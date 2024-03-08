import { MigrationInterface, QueryRunner } from "typeorm";

export class AddLatLngAsApiPropertyAddCoordinatesAsColumn1707849535872 implements MigrationInterface {
  name = "AddLatLngAsApiPropertyAddCoordinatesAsColumn1707849535872";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "geolocation" DROP COLUMN "lat"`);
    await queryRunner.query(`ALTER TABLE "geolocation" DROP COLUMN "lng"`);
    await queryRunner.query(`ALTER TABLE "shop_request" DROP COLUMN "lat"`);
    await queryRunner.query(`ALTER TABLE "shop_request" DROP COLUMN "lng"`);
    await queryRunner.query(`ALTER TABLE "geolocation" ADD "point" geography(Point, 4326) NOT NULL DEFAULT ST_GeogFromText('POINT(0 0)')`);
    await queryRunner.query(`ALTER TABLE "shop_request" ADD "point" geography(Point, 4326) NOT NULL DEFAULT ST_GeogFromText('POINT(0 0)')`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "shop_request" DROP COLUMN "point"`);
    await queryRunner.query(`ALTER TABLE "geolocation" DROP COLUMN "point"`);
    await queryRunner.query(`ALTER TABLE "shop_request" ADD "lng" numeric(11,8) NOT NULL DEFAULT 0.0`);
    await queryRunner.query(`ALTER TABLE "shop_request" ADD "lat" numeric(10,8) NOT NULL DEFAULT 0.0`);
    await queryRunner.query(`ALTER TABLE "geolocation" ADD "lng" numeric(10,6) NOT NULL DEFAULT 0.0`);
    await queryRunner.query(`ALTER TABLE "geolocation" ADD "lat" numeric(10,6) NOT NULL DEFAULT 0.0`);
  }
}
