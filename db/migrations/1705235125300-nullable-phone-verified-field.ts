import { MigrationInterface, QueryRunner } from "typeorm";

export class NullablePhoneVerifiedField1705235125300 implements MigrationInterface {
    name = 'NullablePhoneVerifiedField1705235125300'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "phone_number" ALTER COLUMN "phoneVerified" DROP NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "phone_number" ALTER COLUMN "phoneVerified" SET NOT NULL`);
    }

}
