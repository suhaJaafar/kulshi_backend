import { MigrationInterface, QueryRunner } from "typeorm";

export class AppleAccount1717929685700 implements MigrationInterface {
    name = 'AppleAccount1717929685700'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "apple_account" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "appleId" character varying NOT NULL, "email" character varying NOT NULL, "emailVerified" TIMESTAMP NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "userId" uuid, CONSTRAINT "REL_c6dfa54a858cf350468ba3160f" UNIQUE ("userId"), CONSTRAINT "PK_3d989c359772df2768314408fdf" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "apple_account" ADD CONSTRAINT "FK_c6dfa54a858cf350468ba3160f7" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "apple_account" DROP CONSTRAINT "FK_c6dfa54a858cf350468ba3160f7"`);
        await queryRunner.query(`DROP TABLE "apple_account"`);
    }

}
