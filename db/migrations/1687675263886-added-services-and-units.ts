import { MigrationInterface, QueryRunner } from "typeorm";

export class AddedServicesAndUnits1687675263886 implements MigrationInterface {
    name = 'AddedServicesAndUnits1687675263886'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "unit" ("id" SERIAL NOT NULL, "name" character varying NOT NULL, "ownerType" character varying NOT NULL DEFAULT false, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_4252c4be609041e559f0c80f58a" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "service" ("id" SERIAL NOT NULL, "name" character varying NOT NULL, "summary" character varying NOT NULL, "description" character varying NOT NULL, "cost" integer NOT NULL, "available" boolean NOT NULL DEFAULT false, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "unitId" integer, "coverId" integer, "shopId" uuid, CONSTRAINT "REL_af7451d43f2b65808253039e5f" UNIQUE ("coverId"), CONSTRAINT "PK_85a21558c006647cd76fdce044b" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "shop" ADD "servicesId" integer`);
        await queryRunner.query(`ALTER TABLE "service" ADD CONSTRAINT "FK_bb07479a351661b8f4f0e135919" FOREIGN KEY ("unitId") REFERENCES "unit"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "service" ADD CONSTRAINT "FK_af7451d43f2b65808253039e5f0" FOREIGN KEY ("coverId") REFERENCES "image"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "service" ADD CONSTRAINT "FK_4ccfdce880e7bd3926343dac35d" FOREIGN KEY ("shopId") REFERENCES "shop"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "shop" ADD CONSTRAINT "FK_bef30ccf510b6ac6f90d6aa8ca7" FOREIGN KEY ("servicesId") REFERENCES "service"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "shop" DROP CONSTRAINT "FK_bef30ccf510b6ac6f90d6aa8ca7"`);
        await queryRunner.query(`ALTER TABLE "service" DROP CONSTRAINT "FK_4ccfdce880e7bd3926343dac35d"`);
        await queryRunner.query(`ALTER TABLE "service" DROP CONSTRAINT "FK_af7451d43f2b65808253039e5f0"`);
        await queryRunner.query(`ALTER TABLE "service" DROP CONSTRAINT "FK_bb07479a351661b8f4f0e135919"`);
        await queryRunner.query(`ALTER TABLE "shop" DROP COLUMN "servicesId"`);
        await queryRunner.query(`DROP TABLE "service"`);
        await queryRunner.query(`DROP TABLE "unit"`);
    }

}
