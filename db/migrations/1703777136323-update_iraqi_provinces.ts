import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateIraqiProvinces1703777136323 implements MigrationInterface {
    name = 'UpdateIraqiProvinces1703777136323'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "faq" DROP COLUMN "category"`);
        await queryRunner.query(`DROP TYPE "public"."faq_category_enum"`);
        await queryRunner.query(`ALTER TYPE "public"."shop_request_state_enum" RENAME TO "shop_request_state_enum_old"`);
        await queryRunner.query(`CREATE TYPE "public"."IraqiProvincesEnum" AS ENUM('BAGHDAD', 'NINAWA', 'BASRAH', 'SALAH_AL_DIN', 'DUHOK', 'ERBIL', 'SULAYMANIYAH', 'DIYALA', 'WASIT', 'MAYSSAN', 'THI_QAR', 'MUTHANNA', 'BABIL', 'KARBALA', 'NAJAF', 'AL_QADISIYYAH', 'ANBAR', 'KIRKUK', 'HALABJA')`);
        await queryRunner.query(`ALTER TABLE "shop_request" ALTER COLUMN "state" TYPE "public"."IraqiProvincesEnum" USING "state"::"text"::"public"."IraqiProvincesEnum"`);
        await queryRunner.query(`DROP TYPE "public"."shop_request_state_enum_old"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."shop_request_state_enum_old" AS ENUM('BAGHDAD', 'DUHOK', 'ZAKHO', 'MOSUL', 'ERBIL', 'SULAYMANIYAH', 'KIRKUK', 'TIKRIT', 'SAMARRA', 'AL_FALLUJAH', 'KARBALA', 'HILLAH', 'KUT', 'RAMADI', 'NAJAF', 'NASIRIYAH', 'SAMAWAH', 'BASRAH')`);
        await queryRunner.query(`ALTER TABLE "shop_request" ALTER COLUMN "state" TYPE "public"."shop_request_state_enum_old" USING "state"::"text"::"public"."shop_request_state_enum_old"`);
        await queryRunner.query(`DROP TYPE "public"."IraqiProvincesEnum"`);
        await queryRunner.query(`ALTER TYPE "public"."shop_request_state_enum_old" RENAME TO "shop_request_state_enum"`);
        await queryRunner.query(`CREATE TYPE "public"."faq_category_enum" AS ENUM('ACCOUNT', 'ORDER', 'CHAT', 'UI', 'SHOP', 'NETWORK')`);
        await queryRunner.query(`ALTER TABLE "faq" ADD "category" "public"."faq_category_enum" NOT NULL`);
    }

}
