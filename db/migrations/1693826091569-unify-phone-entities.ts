import { MigrationInterface, QueryRunner } from "typeorm";

export class UnifyPhoneEntities1693826091569 implements MigrationInterface {
    name = 'UnifyPhoneEntities1693826091569'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "phone_account" DROP CONSTRAINT "UQ_07ddddcb0293844e4169d835ff9"`);
        await queryRunner.query(`ALTER TABLE "phone_number" DROP COLUMN "post_code"`);
        await queryRunner.query(`ALTER TABLE "phone_number" DROP COLUMN "phone_number"`);
        await queryRunner.query(`ALTER TABLE "phone_account" DROP COLUMN "phone"`);
        await queryRunner.query(`ALTER TABLE "phone_number" ADD "countryCode" integer NOT NULL`);
        await queryRunner.query(`ALTER TABLE "phone_number" ADD "phoneNumber" character varying NOT NULL`);
        await queryRunner.query(`ALTER TABLE "phone_number" ADD "phoneVerified" TIMESTAMP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "phone_account" ADD "phoneNumber" character varying NOT NULL`);
        await queryRunner.query(`ALTER TABLE "phone_account" DROP COLUMN "countryCode"`);
        await queryRunner.query(`ALTER TABLE "phone_account" ADD "countryCode" integer NOT NULL`);
        await queryRunner.query(`ALTER TABLE "phone_number" ADD CONSTRAINT "UQ_0dd43efe9fd9168f802124d7a1a" UNIQUE ("countryCode", "phoneNumber")`);
        await queryRunner.query(`ALTER TABLE "phone_account" ADD CONSTRAINT "UQ_fc9c71daa1bba22cdfec7e12ec7" UNIQUE ("countryCode", "phoneNumber")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "phone_account" DROP CONSTRAINT "UQ_fc9c71daa1bba22cdfec7e12ec7"`);
        await queryRunner.query(`ALTER TABLE "phone_number" DROP CONSTRAINT "UQ_0dd43efe9fd9168f802124d7a1a"`);
        await queryRunner.query(`ALTER TABLE "phone_account" DROP COLUMN "countryCode"`);
        await queryRunner.query(`ALTER TABLE "phone_account" ADD "countryCode" character varying NOT NULL`);
        await queryRunner.query(`ALTER TABLE "phone_account" DROP COLUMN "phoneNumber"`);
        await queryRunner.query(`ALTER TABLE "phone_number" DROP COLUMN "phoneVerified"`);
        await queryRunner.query(`ALTER TABLE "phone_number" DROP COLUMN "phoneNumber"`);
        await queryRunner.query(`ALTER TABLE "phone_number" DROP COLUMN "countryCode"`);
        await queryRunner.query(`ALTER TABLE "phone_account" ADD "phone" character varying NOT NULL`);
        await queryRunner.query(`ALTER TABLE "phone_number" ADD "phone_number" integer NOT NULL`);
        await queryRunner.query(`ALTER TABLE "phone_number" ADD "post_code" integer NOT NULL`);
        await queryRunner.query(`ALTER TABLE "phone_account" ADD CONSTRAINT "UQ_07ddddcb0293844e4169d835ff9" UNIQUE ("phone", "countryCode")`);
    }

}
