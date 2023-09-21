import { MigrationInterface, QueryRunner } from "typeorm";

export class BundleStatus1694889389535 implements MigrationInterface {
    name = 'BundleStatus1694889389535'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "bundle" DROP CONSTRAINT "FK_12a922546237222175a4addcce9"`);
        await queryRunner.query(`ALTER TABLE "service" RENAME COLUMN "available" TO "active"`);
        await queryRunner.query(`ALTER TABLE "bundle" RENAME COLUMN "unitId" TO "active"`);
        await queryRunner.query(`ALTER TABLE "bundle" DROP COLUMN "active"`);
        await queryRunner.query(`ALTER TABLE "bundle" ADD "active" boolean NOT NULL DEFAULT false`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "bundle" DROP COLUMN "active"`);
        await queryRunner.query(`ALTER TABLE "bundle" ADD "active" integer`);
        await queryRunner.query(`ALTER TABLE "bundle" RENAME COLUMN "active" TO "unitId"`);
        await queryRunner.query(`ALTER TABLE "service" RENAME COLUMN "active" TO "available"`);
        await queryRunner.query(`ALTER TABLE "bundle" ADD CONSTRAINT "FK_12a922546237222175a4addcce9" FOREIGN KEY ("unitId") REFERENCES "unit"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

}
