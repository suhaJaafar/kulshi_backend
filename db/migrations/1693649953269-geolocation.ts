import { MigrationInterface, QueryRunner } from "typeorm";

export class Geolocation1693649953269 implements MigrationInterface {
    name = 'Geolocation1693649953269'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "geolocation" ("id" SERIAL NOT NULL, "country" character varying NOT NULL, "post_code_country" integer NOT NULL, "state" character varying NOT NULL, "street" character varying NOT NULL, "home_number" integer NOT NULL, "lat" numeric(10,6) NOT NULL, "lng" numeric(10,6) NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "shopId" uuid, "userId" uuid, CONSTRAINT "REL_8678870e71d06d7e1534f6ee9b" UNIQUE ("shopId"), CONSTRAINT "REL_930737eb862be8d0b280559362" UNIQUE ("userId"), CONSTRAINT "PK_36aa5f8d0de597a21a725ee1cc2" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "user" ADD "locationId" integer`);
        await queryRunner.query(`ALTER TABLE "user" ADD CONSTRAINT "UQ_93e37a8413a5745a9b52bc3c0c1" UNIQUE ("locationId")`);
        await queryRunner.query(`ALTER TABLE "geolocation" ADD CONSTRAINT "FK_8678870e71d06d7e1534f6ee9b8" FOREIGN KEY ("shopId") REFERENCES "shop"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "geolocation" ADD CONSTRAINT "FK_930737eb862be8d0b2805593629" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "user" ADD CONSTRAINT "FK_93e37a8413a5745a9b52bc3c0c1" FOREIGN KEY ("locationId") REFERENCES "geolocation"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user" DROP CONSTRAINT "FK_93e37a8413a5745a9b52bc3c0c1"`);
        await queryRunner.query(`ALTER TABLE "geolocation" DROP CONSTRAINT "FK_930737eb862be8d0b2805593629"`);
        await queryRunner.query(`ALTER TABLE "geolocation" DROP CONSTRAINT "FK_8678870e71d06d7e1534f6ee9b8"`);
        await queryRunner.query(`ALTER TABLE "user" DROP CONSTRAINT "UQ_93e37a8413a5745a9b52bc3c0c1"`);
        await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "locationId"`);
        await queryRunner.query(`DROP TABLE "geolocation"`);
    }

}
