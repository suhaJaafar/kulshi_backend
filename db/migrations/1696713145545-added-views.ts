import { MigrationInterface, QueryRunner } from "typeorm";

export class AddedViews1696713145545 implements MigrationInterface {
    name = 'AddedViews1696713145545'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "view" ("id" SERIAL NOT NULL, "totalViews" integer NOT NULL, "viewsWeekly" integer NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "shopId" uuid, "serviceId" integer, CONSTRAINT "PK_86cfb9e426c77d60b900fe2b543" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "view" ADD CONSTRAINT "FK_5f6f3f504da21492cc96fd1aa82" FOREIGN KEY ("shopId") REFERENCES "shop"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "view" ADD CONSTRAINT "FK_6b9483b1ea1693281861ad325bb" FOREIGN KEY ("serviceId") REFERENCES "service"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "view" DROP CONSTRAINT "FK_6b9483b1ea1693281861ad325bb"`);
        await queryRunner.query(`ALTER TABLE "view" DROP CONSTRAINT "FK_5f6f3f504da21492cc96fd1aa82"`);
        await queryRunner.query(`DROP TABLE "view"`);
    }

}
