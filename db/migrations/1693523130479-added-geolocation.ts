import { MigrationInterface, QueryRunner } from "typeorm";

export class AddedGeolocation1693523130479 implements MigrationInterface {
    name = 'AddedGeolocation1693523130479'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "kul_geolocation" ("id" SERIAL NOT NULL, "country" character varying NOT NULL, "post_code_country" integer NOT NULL, "state" character varying NOT NULL, "street" character varying NOT NULL, "home_number" integer NOT NULL, "lat" numeric(10,6) NOT NULL, "lng" numeric(10,6) NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "shopId" uuid, "userId" uuid, CONSTRAINT "REL_70d7acb6dcf85f8e8ba01cb67a" UNIQUE ("shopId"), CONSTRAINT "REL_0533efa80e2eb21b797e784bc9" UNIQUE ("userId"), CONSTRAINT "PK_78bd3ecd2a70406e5287acf037e" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "user" ADD "locationId" integer`);
        await queryRunner.query(`ALTER TABLE "user" ADD CONSTRAINT "UQ_93e37a8413a5745a9b52bc3c0c1" UNIQUE ("locationId")`);
        await queryRunner.query(`ALTER TABLE "kul_geolocation" ADD CONSTRAINT "FK_70d7acb6dcf85f8e8ba01cb67ae" FOREIGN KEY ("shopId") REFERENCES "shop"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "kul_geolocation" ADD CONSTRAINT "FK_0533efa80e2eb21b797e784bc95" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "user" ADD CONSTRAINT "FK_93e37a8413a5745a9b52bc3c0c1" FOREIGN KEY ("locationId") REFERENCES "kul_geolocation"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user" DROP CONSTRAINT "FK_93e37a8413a5745a9b52bc3c0c1"`);
        await queryRunner.query(`ALTER TABLE "kul_geolocation" DROP CONSTRAINT "FK_0533efa80e2eb21b797e784bc95"`);
        await queryRunner.query(`ALTER TABLE "kul_geolocation" DROP CONSTRAINT "FK_70d7acb6dcf85f8e8ba01cb67ae"`);
        await queryRunner.query(`ALTER TABLE "user" DROP CONSTRAINT "UQ_93e37a8413a5745a9b52bc3c0c1"`);
        await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "locationId"`);
        await queryRunner.query(`DROP TABLE "kul_geolocation"`);
    }

}
