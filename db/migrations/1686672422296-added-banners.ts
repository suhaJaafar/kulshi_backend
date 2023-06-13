import { MigrationInterface, QueryRunner } from "typeorm";

export class AddedBanners1686672422296 implements MigrationInterface {
    name = 'AddedBanners1686672422296'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "shop" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "bio" text NOT NULL, "description" text NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_ad47b7c6121fe31cb4b05438e44" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."banner_bannerstatus_enum" AS ENUM('ACTIVE', 'INACTIVE')`);
        await queryRunner.query(`CREATE TABLE "banner" ("id" SERIAL NOT NULL, "title" character varying NOT NULL, "summary" text NOT NULL, "content" text NOT NULL, "bannerStatus" "public"."banner_bannerstatus_enum" NOT NULL DEFAULT 'INACTIVE', "startDate" TIMESTAMP NOT NULL, "expireDate" TIMESTAMP NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "coverId" integer, CONSTRAINT "REL_6671007a220822b2ff103c333d" UNIQUE ("coverId"), CONSTRAINT "PK_6d9e2570b3d85ba37b681cd4256" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "user" ADD "shopId" uuid`);
        await queryRunner.query(`ALTER TABLE "user" ADD CONSTRAINT "UQ_b3eecbc38c05d841d8ebc94ca0f" UNIQUE ("shopId")`);
        await queryRunner.query(`ALTER TABLE "image" ADD "shopId" uuid`);
        await queryRunner.query(`ALTER TABLE "user" ADD CONSTRAINT "FK_b3eecbc38c05d841d8ebc94ca0f" FOREIGN KEY ("shopId") REFERENCES "shop"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "image" ADD CONSTRAINT "FK_7778fb6cad53b83f696bec84c0c" FOREIGN KEY ("shopId") REFERENCES "shop"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "banner" ADD CONSTRAINT "FK_6671007a220822b2ff103c333df" FOREIGN KEY ("coverId") REFERENCES "image"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "banner" DROP CONSTRAINT "FK_6671007a220822b2ff103c333df"`);
        await queryRunner.query(`ALTER TABLE "image" DROP CONSTRAINT "FK_7778fb6cad53b83f696bec84c0c"`);
        await queryRunner.query(`ALTER TABLE "user" DROP CONSTRAINT "FK_b3eecbc38c05d841d8ebc94ca0f"`);
        await queryRunner.query(`ALTER TABLE "image" DROP COLUMN "shopId"`);
        await queryRunner.query(`ALTER TABLE "user" DROP CONSTRAINT "UQ_b3eecbc38c05d841d8ebc94ca0f"`);
        await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "shopId"`);
        await queryRunner.query(`DROP TABLE "banner"`);
        await queryRunner.query(`DROP TYPE "public"."banner_bannerstatus_enum"`);
        await queryRunner.query(`DROP TABLE "shop"`);
    }

}
