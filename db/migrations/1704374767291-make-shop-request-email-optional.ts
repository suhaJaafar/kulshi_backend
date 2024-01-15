import { MigrationInterface, QueryRunner } from "typeorm";

export class MakeShopRequestEmailOptional1704374767291 implements MigrationInterface {
    name = 'MakeShopRequestEmailOptional1704374767291'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "shop_request" ALTER COLUMN "email" DROP NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "shop_request" ALTER COLUMN "email" SET NOT NULL`);
    }

}
