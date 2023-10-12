import { MigrationInterface, QueryRunner } from "typeorm";

export class FacebookAccounts1696709671208 implements MigrationInterface {
    name = 'FacebookAccounts1696709671208'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "facebook_account" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "facebookId" character varying NOT NULL, "email" character varying NOT NULL, "emailVerified" TIMESTAMP NOT NULL, "picture" character varying, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "userId" uuid, CONSTRAINT "REL_8097bead9f75a27df4fd751e5c" UNIQUE ("userId"), CONSTRAINT "PK_6745b920b6ccf9c4b10186a5dae" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "facebook_account" ADD CONSTRAINT "FK_8097bead9f75a27df4fd751e5c6" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "facebook_account" DROP CONSTRAINT "FK_8097bead9f75a27df4fd751e5c6"`);
        await queryRunner.query(`DROP TABLE "facebook_account"`);
    }

}
