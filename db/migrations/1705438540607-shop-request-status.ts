import { MigrationInterface, QueryRunner } from "typeorm";

export class ShopRequestStatus1705438540607 implements MigrationInterface {
    name = 'ShopRequestStatus1705438540607'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."ShopRequestStatusEnum" AS ENUM('APPROVED', 'PENDING', 'REJECTED')`);
        await queryRunner.query(`ALTER TABLE "shop_request" ADD "status" "public"."ShopRequestStatusEnum" NOT NULL DEFAULT 'PENDING'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "shop_request" DROP COLUMN "status"`);
        await queryRunner.query(`DROP TYPE "public"."ShopRequestStatusEnum"`);
    }

}
