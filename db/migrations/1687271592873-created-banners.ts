import { MigrationInterface, QueryRunner } from "typeorm";

export class CreatedBanners1687271592873 implements MigrationInterface {
    name = 'CreatedBanners1687271592873'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "banner" ("id" SERIAL NOT NULL, "title" character varying NOT NULL, "summary" text NOT NULL, "content" text NOT NULL, "active" boolean NOT NULL DEFAULT false, "startAt" TIMESTAMP NOT NULL, "expireAt" TIMESTAMP NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "coverId" integer, CONSTRAINT "REL_6671007a220822b2ff103c333d" UNIQUE ("coverId"), CONSTRAINT "PK_6d9e2570b3d85ba37b681cd4256" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "banner" ADD CONSTRAINT "FK_6671007a220822b2ff103c333df" FOREIGN KEY ("coverId") REFERENCES "image"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "banner" DROP CONSTRAINT "FK_6671007a220822b2ff103c333df"`);
        await queryRunner.query(`DROP TABLE "banner"`);
    }

}
