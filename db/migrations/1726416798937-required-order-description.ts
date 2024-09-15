import { MigrationInterface, QueryRunner } from "typeorm";

export class RequiredOrderDescription1726416798937 implements MigrationInterface {
    name = 'RequiredOrderDescription1726416798937'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "order" ALTER COLUMN "description" SET NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "order" ALTER COLUMN "description" DROP NOT NULL`);
    }

}
