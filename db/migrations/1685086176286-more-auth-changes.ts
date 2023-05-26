import { MigrationInterface, QueryRunner } from "typeorm";

export class MoreAuthChanges1685086176286 implements MigrationInterface {
    name = 'MoreAuthChanges1685086176286'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user" DROP CONSTRAINT "FK_b0d70700d9819621fecd9eb72f1"`);
        await queryRunner.query(`ALTER TABLE "user" DROP CONSTRAINT "FK_c380f9d6a81a10097fcf5d7ff30"`);
        await queryRunner.query(`ALTER TABLE "user" ADD CONSTRAINT "FK_b0d70700d9819621fecd9eb72f1" FOREIGN KEY ("googleAccountId") REFERENCES "google_account"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "user" ADD CONSTRAINT "FK_c380f9d6a81a10097fcf5d7ff30" FOREIGN KEY ("phoneAccountId") REFERENCES "phone_account"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user" DROP CONSTRAINT "FK_c380f9d6a81a10097fcf5d7ff30"`);
        await queryRunner.query(`ALTER TABLE "user" DROP CONSTRAINT "FK_b0d70700d9819621fecd9eb72f1"`);
        await queryRunner.query(`ALTER TABLE "user" ADD CONSTRAINT "FK_c380f9d6a81a10097fcf5d7ff30" FOREIGN KEY ("phoneAccountId") REFERENCES "phone_account"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "user" ADD CONSTRAINT "FK_b0d70700d9819621fecd9eb72f1" FOREIGN KEY ("googleAccountId") REFERENCES "google_account"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

}
