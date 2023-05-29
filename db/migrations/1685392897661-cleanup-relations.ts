import { MigrationInterface, QueryRunner } from "typeorm";

export class CleanupRelations1685392897661 implements MigrationInterface {
    name = 'CleanupRelations1685392897661'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user" DROP CONSTRAINT "FK_b0d70700d9819621fecd9eb72f1"`);
        await queryRunner.query(`ALTER TABLE "user" DROP CONSTRAINT "FK_c380f9d6a81a10097fcf5d7ff30"`);
        await queryRunner.query(`ALTER TABLE "image" DROP CONSTRAINT "FK_dc40417dfa0c7fbd70b8eb880cc"`);
        await queryRunner.query(`ALTER TABLE "image" DROP COLUMN "userId"`);
        await queryRunner.query(`ALTER TABLE "phone_account" ADD "countryCode" character varying NOT NULL`);
        await queryRunner.query(`ALTER TABLE "user" ADD "imageId" integer`);
        await queryRunner.query(`ALTER TABLE "user" ADD CONSTRAINT "UQ_5e028298e103e1694147ada69e5" UNIQUE ("imageId")`);
        await queryRunner.query(`ALTER TABLE "phone_account" ADD CONSTRAINT "UQ_07ddddcb0293844e4169d835ff9" UNIQUE ("countryCode", "phone")`);
        await queryRunner.query(`ALTER TABLE "user" ADD CONSTRAINT "FK_b0d70700d9819621fecd9eb72f1" FOREIGN KEY ("googleAccountId") REFERENCES "google_account"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "user" ADD CONSTRAINT "FK_c380f9d6a81a10097fcf5d7ff30" FOREIGN KEY ("phoneAccountId") REFERENCES "phone_account"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "user" ADD CONSTRAINT "FK_5e028298e103e1694147ada69e5" FOREIGN KEY ("imageId") REFERENCES "image"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user" DROP CONSTRAINT "FK_5e028298e103e1694147ada69e5"`);
        await queryRunner.query(`ALTER TABLE "user" DROP CONSTRAINT "FK_c380f9d6a81a10097fcf5d7ff30"`);
        await queryRunner.query(`ALTER TABLE "user" DROP CONSTRAINT "FK_b0d70700d9819621fecd9eb72f1"`);
        await queryRunner.query(`ALTER TABLE "phone_account" DROP CONSTRAINT "UQ_07ddddcb0293844e4169d835ff9"`);
        await queryRunner.query(`ALTER TABLE "user" DROP CONSTRAINT "UQ_5e028298e103e1694147ada69e5"`);
        await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "imageId"`);
        await queryRunner.query(`ALTER TABLE "phone_account" DROP COLUMN "countryCode"`);
        await queryRunner.query(`ALTER TABLE "image" ADD "userId" uuid`);
        await queryRunner.query(`ALTER TABLE "image" ADD CONSTRAINT "FK_dc40417dfa0c7fbd70b8eb880cc" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "user" ADD CONSTRAINT "FK_c380f9d6a81a10097fcf5d7ff30" FOREIGN KEY ("phoneAccountId") REFERENCES "phone_account"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "user" ADD CONSTRAINT "FK_b0d70700d9819621fecd9eb72f1" FOREIGN KEY ("googleAccountId") REFERENCES "google_account"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

}
