import { MigrationInterface, QueryRunner } from "typeorm";

export class AddedSoftDeleteUser1703461217772 implements MigrationInterface {
    name = 'AddedSoftDeleteUser1703461217772'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "image" ADD "deleted_at" TIMESTAMP`);
        await queryRunner.query(`ALTER TABLE "user" ADD "deleted_at" TIMESTAMP`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "deleted_at"`);
        await queryRunner.query(`ALTER TABLE "image" DROP COLUMN "deleted_at"`);
    }

}
