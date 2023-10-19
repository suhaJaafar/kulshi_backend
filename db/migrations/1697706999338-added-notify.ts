import { MigrationInterface, QueryRunner } from "typeorm";

export class AddedNotify1697706999338 implements MigrationInterface {
    name = 'AddedNotify1697706999338'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."shop_request_state_enum" AS ENUM('BAGHDAD', 'DUHOK', 'ZAKHO', 'MOSUL', 'ERBIL', 'SULAYMANIYAH', 'KIRKUK', 'TIKRIT', 'SAMARRA', 'AL_FALLUJAH', 'KARBALA', 'HILLAH', 'KUT', 'RAMADI', 'NAJAF', 'NASIRIYAH', 'SAMAWAH', 'BASRAH')`);
        await queryRunner.query(`CREATE TABLE "shop_request" ("id" SERIAL NOT NULL, "name" character varying NOT NULL, "bio" text NOT NULL, "description" text NOT NULL, "countryCode" integer NOT NULL, "phoneNumber" character varying NOT NULL, "email" character varying NOT NULL, "message" character varying, "country" character varying NOT NULL, "state" "public"."shop_request_state_enum" NOT NULL, "lat" numeric(10,8) NOT NULL, "lng" numeric(11,8) NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "userId" uuid, CONSTRAINT "REL_de771583882a7eb7cae1f2732e" UNIQUE ("userId"), CONSTRAINT "PK_86bce91eda58c3255e92e1ec0f3" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "shop" DROP COLUMN "approved"`);
        await queryRunner.query(`ALTER TABLE "shop" ADD "approvedAt" TIMESTAMP`);
        await queryRunner.query(`ALTER TABLE "shop" ADD "requestedAt" TIMESTAMP`);
        await queryRunner.query(`ALTER TABLE "shop_request" ADD CONSTRAINT "FK_de771583882a7eb7cae1f2732ea" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "shop_request" DROP CONSTRAINT "FK_de771583882a7eb7cae1f2732ea"`);
        await queryRunner.query(`ALTER TABLE "shop" DROP COLUMN "requestedAt"`);
        await queryRunner.query(`ALTER TABLE "shop" DROP COLUMN "approvedAt"`);
        await queryRunner.query(`ALTER TABLE "shop" ADD "approved" TIMESTAMP`);
        await queryRunner.query(`DROP TABLE "shop_request"`);
        await queryRunner.query(`DROP TYPE "public"."shop_request_state_enum"`);
    }

}
