import { MigrationInterface, QueryRunner } from "typeorm";

export class AddedOrder1714398632140 implements MigrationInterface {
    name = 'AddedOrder1714398632140'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."order_status_status_enum" AS ENUM('PENDING', 'CANCELED', 'REJECTED', 'ACCEPTED', 'STARTED', 'COMPLETED')`);
        await queryRunner.query(`CREATE TABLE "order_status" ("id" SERIAL NOT NULL, "status" "public"."order_status_status_enum" NOT NULL DEFAULT 'PENDING', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "orderId" uuid, CONSTRAINT "UQ_7bd584ddbb973fad4e32e0463c5" UNIQUE ("status", "orderId"), CONSTRAINT "PK_8ea75b2a26f83f3bc98b9c6aaf6" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_cebd2e1627ddddc1857fd335bc" ON "order_status" ("status") `);
        await queryRunner.query(`CREATE TABLE "order" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "totalPrice" integer NOT NULL, "totalPriceTo" integer NOT NULL, "statusMessage" character varying NOT NULL, "cancellationReason" character varying NOT NULL, "description" character varying, "snapshot" jsonb NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "shopId" uuid, "userId" uuid, CONSTRAINT "PK_1031171c13130102495201e3e20" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "faq" DROP COLUMN "category"`);
        await queryRunner.query(`DROP TYPE "public"."faq_category_enum"`);
        await queryRunner.query(`ALTER TABLE "chat_message" ADD "orderId" uuid`);
        await queryRunner.query(`ALTER TABLE "chat_message" ADD CONSTRAINT "UQ_9b4deb8b76afc8ec8a1802d0dc3" UNIQUE ("orderId")`);
        await queryRunner.query(`ALTER TABLE "seed" ADD "orderId" uuid`);
        await queryRunner.query(`ALTER TABLE "seed" ADD CONSTRAINT "UQ_062dcf056d95d4e251dcf7699a4" UNIQUE ("orderId")`);
        await queryRunner.query(`ALTER TABLE "order_status" ADD CONSTRAINT "FK_014fe4a8ab95c64fdb7b8beb253" FOREIGN KEY ("orderId") REFERENCES "order"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "chat_message" ADD CONSTRAINT "FK_9b4deb8b76afc8ec8a1802d0dc3" FOREIGN KEY ("orderId") REFERENCES "order"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "order" ADD CONSTRAINT "FK_318cc4bdeb61d336e3a01f4b767" FOREIGN KEY ("shopId") REFERENCES "shop"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "order" ADD CONSTRAINT "FK_caabe91507b3379c7ba73637b84" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "seed" ADD CONSTRAINT "FK_062dcf056d95d4e251dcf7699a4" FOREIGN KEY ("orderId") REFERENCES "order"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "seed" DROP CONSTRAINT "FK_062dcf056d95d4e251dcf7699a4"`);
        await queryRunner.query(`ALTER TABLE "order" DROP CONSTRAINT "FK_caabe91507b3379c7ba73637b84"`);
        await queryRunner.query(`ALTER TABLE "order" DROP CONSTRAINT "FK_318cc4bdeb61d336e3a01f4b767"`);
        await queryRunner.query(`ALTER TABLE "chat_message" DROP CONSTRAINT "FK_9b4deb8b76afc8ec8a1802d0dc3"`);
        await queryRunner.query(`ALTER TABLE "order_status" DROP CONSTRAINT "FK_014fe4a8ab95c64fdb7b8beb253"`);
        await queryRunner.query(`ALTER TABLE "seed" DROP CONSTRAINT "UQ_062dcf056d95d4e251dcf7699a4"`);
        await queryRunner.query(`ALTER TABLE "seed" DROP COLUMN "orderId"`);
        await queryRunner.query(`ALTER TABLE "chat_message" DROP CONSTRAINT "UQ_9b4deb8b76afc8ec8a1802d0dc3"`);
        await queryRunner.query(`ALTER TABLE "chat_message" DROP COLUMN "orderId"`);
        await queryRunner.query(`CREATE TYPE "public"."faq_category_enum" AS ENUM('ACCOUNT', 'ORDER', 'CHAT', 'UI', 'SHOP', 'NETWORK')`);
        await queryRunner.query(`ALTER TABLE "faq" ADD "category" "public"."faq_category_enum" NOT NULL`);
        await queryRunner.query(`DROP TABLE "order"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_cebd2e1627ddddc1857fd335bc"`);
        await queryRunner.query(`DROP TABLE "order_status"`);
        await queryRunner.query(`DROP TYPE "public"."order_status_status_enum"`);
    }

}
