import { MigrationInterface, QueryRunner } from "typeorm";

export class PhoneNumberResources1689671194372 implements MigrationInterface {
    name = 'PhoneNumberResources1689671194372'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "phone_number" ("id" SERIAL NOT NULL, "post_code" integer NOT NULL, "phone_number" integer NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "shopId" uuid, CONSTRAINT "PK_c16f58426537a660b3f2a26e983" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "user" ADD "phoneNumberId" integer`);
        await queryRunner.query(`ALTER TABLE "user" ADD CONSTRAINT "UQ_a0a445b6718fa26223d0fff88a5" UNIQUE ("phoneNumberId")`);
        await queryRunner.query(`ALTER TABLE "phone_number" ADD CONSTRAINT "FK_f7b6484747775f827d653806ecb" FOREIGN KEY ("shopId") REFERENCES "shop"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "user" ADD CONSTRAINT "FK_a0a445b6718fa26223d0fff88a5" FOREIGN KEY ("phoneNumberId") REFERENCES "phone_number"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user" DROP CONSTRAINT "FK_a0a445b6718fa26223d0fff88a5"`);
        await queryRunner.query(`ALTER TABLE "phone_number" DROP CONSTRAINT "FK_f7b6484747775f827d653806ecb"`);
        await queryRunner.query(`ALTER TABLE "user" DROP CONSTRAINT "UQ_a0a445b6718fa26223d0fff88a5"`);
        await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "phoneNumberId"`);
        await queryRunner.query(`DROP TABLE "phone_number"`);
    }

}
