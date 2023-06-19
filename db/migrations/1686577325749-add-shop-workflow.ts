import { MigrationInterface, QueryRunner } from "typeorm";

export class AddShopWorkflow1686577325749 implements MigrationInterface {
    name = 'AddShopWorkflow1686577325749'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "shop" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "bio" text NOT NULL, "description" text NOT NULL, "active" boolean NOT NULL DEFAULT false, "approved" TIMESTAMP, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_ad47b7c6121fe31cb4b05438e44" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "role"`);
        await queryRunner.query(`DROP TYPE "public"."user_role_enum"`);
        await queryRunner.query(`CREATE TYPE "public"."user_roles_enum" AS ENUM('USER', 'ADMIN', 'SHOP')`);
        await queryRunner.query(`ALTER TABLE "user" ADD "roles" "public"."user_roles_enum" array NOT NULL DEFAULT '{USER}'`);
        await queryRunner.query(`ALTER TABLE "user" ADD "shopId" uuid`);
        await queryRunner.query(`ALTER TABLE "user" ADD CONSTRAINT "UQ_b3eecbc38c05d841d8ebc94ca0f" UNIQUE ("shopId")`);
        await queryRunner.query(`ALTER TABLE "image" ADD "shopId" uuid`);
        await queryRunner.query(`ALTER TABLE "user" ADD CONSTRAINT "FK_b3eecbc38c05d841d8ebc94ca0f" FOREIGN KEY ("shopId") REFERENCES "shop"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "image" ADD CONSTRAINT "FK_7778fb6cad53b83f696bec84c0c" FOREIGN KEY ("shopId") REFERENCES "shop"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "image" DROP CONSTRAINT "FK_7778fb6cad53b83f696bec84c0c"`);
        await queryRunner.query(`ALTER TABLE "user" DROP CONSTRAINT "FK_b3eecbc38c05d841d8ebc94ca0f"`);
        await queryRunner.query(`ALTER TABLE "image" DROP COLUMN "shopId"`);
        await queryRunner.query(`ALTER TABLE "user" DROP CONSTRAINT "UQ_b3eecbc38c05d841d8ebc94ca0f"`);
        await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "shopId"`);
        await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "roles"`);
        await queryRunner.query(`DROP TYPE "public"."user_roles_enum"`);
        await queryRunner.query(`CREATE TYPE "public"."user_role_enum" AS ENUM('USER', 'ADMIN', 'SHOP')`);
        await queryRunner.query(`ALTER TABLE "user" ADD "role" "public"."user_role_enum" NOT NULL DEFAULT 'USER'`);
        await queryRunner.query(`DROP TABLE "shop"`);
    }

}
