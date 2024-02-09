import { MigrationInterface, QueryRunner } from "typeorm";

export class ReplaceLatLngWithPoint1707424439905 implements MigrationInterface {
    name = 'ReplaceLatLngWithPoint1707424439905'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "geolocation" DROP COLUMN "lat"`);
        await queryRunner.query(`ALTER TABLE "geolocation" DROP COLUMN "lng"`);
        await queryRunner.query(`ALTER TABLE "faq" DROP COLUMN "category"`);
        await queryRunner.query(`DROP TYPE "public"."faq_category_enum"`);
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
        await queryRunner.query(`CREATE TYPE "public"."faq_category_enum" AS ENUM('ACCOUNT', 'ORDER', 'CHAT', 'UI', 'SHOP', 'NETWORK')`);
        await queryRunner.query(`ALTER TABLE "faq" ADD "category" "public"."faq_category_enum" NOT NULL`);
        await queryRunner.query(`ALTER TABLE "geolocation" ADD "lng" numeric(10,6) NOT NULL`);
        await queryRunner.query(`ALTER TABLE "geolocation" ADD "lat" numeric(10,6) NOT NULL`);
    }

}
