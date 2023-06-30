import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdatedBanners1687953212617 implements MigrationInterface {
    name = 'UpdatedBanners1687953212617'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "banner" DROP CONSTRAINT "FK_6671007a220822b2ff103c333df"`);
        await queryRunner.query(`ALTER TABLE "banner" ADD CONSTRAINT "FK_6671007a220822b2ff103c333df" FOREIGN KEY ("coverId") REFERENCES "image"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "banner" DROP CONSTRAINT "FK_6671007a220822b2ff103c333df"`);
        await queryRunner.query(`ALTER TABLE "banner" ADD CONSTRAINT "FK_6671007a220822b2ff103c333df" FOREIGN KEY ("coverId") REFERENCES "image"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

}
