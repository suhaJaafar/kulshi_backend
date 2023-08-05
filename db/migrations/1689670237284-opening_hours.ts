import { MigrationInterface, QueryRunner } from "typeorm";

export class OpeningHours1689670237284 implements MigrationInterface {
    name = 'OpeningHours1689670237284'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."opening_hour_day_enum" AS ENUM('MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY')`);
        await queryRunner.query(`CREATE TABLE "opening_hour" ("id" SERIAL NOT NULL, "openFrom" TIMESTAMP NOT NULL, "openTo" TIMESTAMP NOT NULL, "day" "public"."opening_hour_day_enum" NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "shopId" uuid, CONSTRAINT "PK_6551ceb95c04da8afd85da470c9" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "opening_hour" ADD CONSTRAINT "FK_ce4f8bad09f472b9c4e657d3868" FOREIGN KEY ("shopId") REFERENCES "shop"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "opening_hour" DROP CONSTRAINT "FK_ce4f8bad09f472b9c4e657d3868"`);
        await queryRunner.query(`DROP TABLE "opening_hour"`);
        await queryRunner.query(`DROP TYPE "public"."opening_hour_day_enum"`);
    }

}
