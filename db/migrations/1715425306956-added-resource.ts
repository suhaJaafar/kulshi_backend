import { MigrationInterface, QueryRunner } from "typeorm";

export class AddedResource1715425306956 implements MigrationInterface {
    name = 'AddedResource1715425306956'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "seed" DROP CONSTRAINT "FK_062dcf056d95d4e251dcf7699a4"`);
        await queryRunner.query(`ALTER TABLE "order" DROP COLUMN "statusMessage"`);
        await queryRunner.query(`ALTER TABLE "order" DROP COLUMN "cancellationReason"`);
        await queryRunner.query(`ALTER TABLE "seed" DROP CONSTRAINT "UQ_062dcf056d95d4e251dcf7699a4"`);
        await queryRunner.query(`ALTER TABLE "seed" DROP COLUMN "orderId"`);
        await queryRunner.query(`ALTER TABLE "order" ADD "terminationReason" character varying`);
        await queryRunner.query(`ALTER TABLE "order" ADD "conversationId" integer`);
        await queryRunner.query(`ALTER TABLE "order_status" DROP CONSTRAINT "UQ_7bd584ddbb973fad4e32e0463c5"`);
        await queryRunner.query(`ALTER TYPE "public"."order_status_status_enum" RENAME TO "order_status_status_enum_old"`);
        await queryRunner.query(`CREATE TYPE "public"."OrderStatusTypes" AS ENUM('PENDING', 'CANCELED', 'REJECTED', 'ACCEPTED', 'STARTED', 'COMPLETED')`);
        await queryRunner.query(`ALTER TABLE "order_status" ALTER COLUMN "status" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "order_status" ALTER COLUMN "status" TYPE "public"."OrderStatusTypes" USING "status"::"text"::"public"."OrderStatusTypes"`);
        await queryRunner.query(`ALTER TABLE "order_status" ALTER COLUMN "status" SET DEFAULT 'PENDING'`);
        await queryRunner.query(`DROP TYPE "public"."order_status_status_enum_old"`);
        await queryRunner.query(`ALTER TABLE "order" ALTER COLUMN "totalPriceTo" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "order_status" ADD CONSTRAINT "UQ_7bd584ddbb973fad4e32e0463c5" UNIQUE ("status", "orderId")`);
        await queryRunner.query(`ALTER TABLE "order" ADD CONSTRAINT "FK_65aa802138eb82d79c929ee3ef6" FOREIGN KEY ("conversationId") REFERENCES "chat_conversation"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "order" DROP CONSTRAINT "FK_65aa802138eb82d79c929ee3ef6"`);
        await queryRunner.query(`ALTER TABLE "order_status" DROP CONSTRAINT "UQ_7bd584ddbb973fad4e32e0463c5"`);
        await queryRunner.query(`ALTER TABLE "order" ALTER COLUMN "totalPriceTo" SET NOT NULL`);
        await queryRunner.query(`CREATE TYPE "public"."order_status_status_enum_old" AS ENUM('PENDING', 'CANCELED', 'REJECTED', 'ACCEPTED', 'STARTED', 'COMPLETED')`);
        await queryRunner.query(`ALTER TABLE "order_status" ALTER COLUMN "status" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "order_status" ALTER COLUMN "status" TYPE "public"."order_status_status_enum_old" USING "status"::"text"::"public"."order_status_status_enum_old"`);
        await queryRunner.query(`ALTER TABLE "order_status" ALTER COLUMN "status" SET DEFAULT 'PENDING'`);
        await queryRunner.query(`DROP TYPE "public"."OrderStatusTypes"`);
        await queryRunner.query(`ALTER TYPE "public"."order_status_status_enum_old" RENAME TO "order_status_status_enum"`);
        await queryRunner.query(`ALTER TABLE "order_status" ADD CONSTRAINT "UQ_7bd584ddbb973fad4e32e0463c5" UNIQUE ("status", "orderId")`);
        await queryRunner.query(`ALTER TABLE "order" DROP COLUMN "conversationId"`);
        await queryRunner.query(`ALTER TABLE "order" DROP COLUMN "terminationReason"`);
        await queryRunner.query(`ALTER TABLE "seed" ADD "orderId" uuid`);
        await queryRunner.query(`ALTER TABLE "seed" ADD CONSTRAINT "UQ_062dcf056d95d4e251dcf7699a4" UNIQUE ("orderId")`);
        await queryRunner.query(`ALTER TABLE "order" ADD "cancellationReason" character varying NOT NULL`);
        await queryRunner.query(`ALTER TABLE "order" ADD "statusMessage" character varying NOT NULL`);
        await queryRunner.query(`ALTER TABLE "seed" ADD CONSTRAINT "FK_062dcf056d95d4e251dcf7699a4" FOREIGN KEY ("orderId") REFERENCES "order"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

}
