import { MigrationInterface, QueryRunner } from "typeorm";

export class AddLatLngAsApiPropertyAddCoordinatesAsColumn1707776635275 implements MigrationInterface {
    name = 'AddLatLngAsApiPropertyAddCoordinatesAsColumn1707776635275'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "geolocation" ALTER COLUMN "coordinates" TYPE geography`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "geolocation" ALTER COLUMN "coordinates" TYPE geography(Point,4326)`);
        await queryRunner.query(`ALTER TABLE "geolocation" ALTER COLUMN "lat" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "geolocation" ALTER COLUMN "lng" DROP DEFAULT`);
    }

}
