import { MigrationInterface, QueryRunner } from "typeorm";

export class Refactoring1694005172534 implements MigrationInterface {
    name = 'Refactoring1694005172534'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "shop_categories_category" DROP CONSTRAINT "FK_55fbea2efc272a5729ea00f4b15"`);
        await queryRunner.query(`ALTER TABLE "service" RENAME COLUMN "cost" TO "price"`);
        await queryRunner.query(`ALTER TABLE "geolocation" DROP COLUMN "post_code"`);
        await queryRunner.query(`ALTER TABLE "geolocation" DROP COLUMN "home_number"`);
        await queryRunner.query(`ALTER TABLE "geolocation" ADD "postCode" integer`);
        await queryRunner.query(`ALTER TABLE "geolocation" ADD "houseNumber" integer`);
        await queryRunner.query(`ALTER TABLE "shop" ADD "coverId" integer`);
        await queryRunner.query(`ALTER TABLE "image" ADD "updatedAt" TIMESTAMP NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "geolocation" ALTER COLUMN "state" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "geolocation" ALTER COLUMN "street" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "archive" DROP CONSTRAINT "UQ_f407d00f8ad5799f72401685670"`);
        await queryRunner.query(`ALTER TABLE "archive" ALTER COLUMN "lang" SET DEFAULT 'ar'`);
        await queryRunner.query(`ALTER TABLE "archive" ADD CONSTRAINT "UQ_f407d00f8ad5799f72401685670" UNIQUE ("slug", "lang")`);
        await queryRunner.query(`ALTER TABLE "shop_categories_category" ADD CONSTRAINT "FK_55fbea2efc272a5729ea00f4b15" FOREIGN KEY ("shopId") REFERENCES "shop"("id") ON DELETE SET NULL ON UPDATE CASCADE`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "shop_categories_category" DROP CONSTRAINT "FK_55fbea2efc272a5729ea00f4b15"`);
        await queryRunner.query(`ALTER TABLE "archive" DROP CONSTRAINT "UQ_f407d00f8ad5799f72401685670"`);
        await queryRunner.query(`ALTER TABLE "archive" ALTER COLUMN "lang" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "archive" ADD CONSTRAINT "UQ_f407d00f8ad5799f72401685670" UNIQUE ("slug", "lang")`);
        await queryRunner.query(`ALTER TABLE "geolocation" ALTER COLUMN "street" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "geolocation" ALTER COLUMN "state" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "image" DROP COLUMN "updatedAt"`);
        await queryRunner.query(`ALTER TABLE "shop" DROP COLUMN "coverId"`);
        await queryRunner.query(`ALTER TABLE "geolocation" DROP COLUMN "houseNumber"`);
        await queryRunner.query(`ALTER TABLE "geolocation" DROP COLUMN "postCode"`);
        await queryRunner.query(`ALTER TABLE "geolocation" ADD "home_number" integer NOT NULL`);
        await queryRunner.query(`ALTER TABLE "geolocation" ADD "post_code" integer NOT NULL`);
        await queryRunner.query(`ALTER TABLE "service" RENAME COLUMN "price" TO "cost"`);
        await queryRunner.query(`ALTER TABLE "shop_categories_category" ADD CONSTRAINT "FK_55fbea2efc272a5729ea00f4b15" FOREIGN KEY ("shopId") REFERENCES "shop"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
    }

}
