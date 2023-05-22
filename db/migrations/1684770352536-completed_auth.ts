import { MigrationInterface, QueryRunner } from "typeorm";

export class CompletedAuth1684770352536 implements MigrationInterface {
    name = 'CompletedAuth1684770352536'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "google_account" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "googleId" character varying NOT NULL, "email" character varying NOT NULL, "emailVerified" TIMESTAMP, "picture" character varying, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_979361816759f5c004aba2c8cb4" UNIQUE ("googleId"), CONSTRAINT "UQ_43c59b288235e733b95d81679c0" UNIQUE ("email"), CONSTRAINT "UQ_2c10f3d134d04373ab0dadae965" UNIQUE ("googleId", "email"), CONSTRAINT "PK_835317e153f37fff1e896fb1d8c" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "phone_account" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "phone" character varying NOT NULL, "phoneVerified" TIMESTAMP NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_d723d65a993dc9bfecd91792420" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "user" ADD "googleAccountId" uuid`);
        await queryRunner.query(`ALTER TABLE "user" ADD CONSTRAINT "UQ_b0d70700d9819621fecd9eb72f1" UNIQUE ("googleAccountId")`);
        await queryRunner.query(`ALTER TABLE "user" ADD "phoneAccountId" uuid`);
        await queryRunner.query(`ALTER TABLE "user" ADD CONSTRAINT "UQ_c380f9d6a81a10097fcf5d7ff30" UNIQUE ("phoneAccountId")`);
        await queryRunner.query(`ALTER TABLE "user" ADD CONSTRAINT "FK_b0d70700d9819621fecd9eb72f1" FOREIGN KEY ("googleAccountId") REFERENCES "google_account"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "user" ADD CONSTRAINT "FK_c380f9d6a81a10097fcf5d7ff30" FOREIGN KEY ("phoneAccountId") REFERENCES "phone_account"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user" DROP CONSTRAINT "FK_c380f9d6a81a10097fcf5d7ff30"`);
        await queryRunner.query(`ALTER TABLE "user" DROP CONSTRAINT "FK_b0d70700d9819621fecd9eb72f1"`);
        await queryRunner.query(`ALTER TABLE "user" DROP CONSTRAINT "UQ_c380f9d6a81a10097fcf5d7ff30"`);
        await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "phoneAccountId"`);
        await queryRunner.query(`ALTER TABLE "user" DROP CONSTRAINT "UQ_b0d70700d9819621fecd9eb72f1"`);
        await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "googleAccountId"`);
        await queryRunner.query(`DROP TABLE "phone_account"`);
        await queryRunner.query(`DROP TABLE "google_account"`);
    }

}
