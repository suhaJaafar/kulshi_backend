import { MigrationInterface, QueryRunner } from "typeorm";

export class AddedFcmToken1726004339311 implements MigrationInterface {
    name = 'AddedFcmToken1726004339311'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."user_device_devicetype_enum" AS ENUM('ANDROID', 'IPHONE', 'WEB')`);
        await queryRunner.query(`CREATE TABLE "user_device" ("id" SERIAL NOT NULL, "token" character varying NOT NULL, "deviceType" "public"."user_device_devicetype_enum" NOT NULL, "deviceModule" character varying NOT NULL, "version" character varying NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "userId" uuid, CONSTRAINT "UQ_f3688bf7f92e04124fa06e3c180" UNIQUE ("token"), CONSTRAINT "PK_0232591a0b48e1eb92f3ec5d0d1" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "user_device" ADD CONSTRAINT "FK_bda1afb30d9e3e8fb30b1e90af7" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user_device" DROP CONSTRAINT "FK_bda1afb30d9e3e8fb30b1e90af7"`);
        await queryRunner.query(`DROP TABLE "user_device"`);
        await queryRunner.query(`DROP TYPE "public"."user_device_devicetype_enum"`);
    }

}
