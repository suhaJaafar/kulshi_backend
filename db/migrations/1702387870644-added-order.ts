import { MigrationInterface, QueryRunner } from "typeorm";

export class AddedOrder1702387870644 implements MigrationInterface {
    name = 'AddedOrder1702387870644'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."order_status_enum" AS ENUM('ACCEPTED', 'CANCELED', 'COMPLETED', 'PENDING', 'REJECTED', 'STARTED')`);
        await queryRunner.query(`CREATE TABLE "order" ("id" SERIAL NOT NULL, "totalPrice" integer NOT NULL, "status" "public"."order_status_enum" NOT NULL, "snapshot" jsonb, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "shopId" uuid, "userId" uuid, CONSTRAINT "PK_1031171c13130102495201e3e20" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_7a9573d6a1fb982772a9123320" ON "order" ("status") `);
        await queryRunner.query(`ALTER TABLE "seed" ADD "orderId" integer`);
        await queryRunner.query(`ALTER TABLE "seed" ADD CONSTRAINT "UQ_062dcf056d95d4e251dcf7699a4" UNIQUE ("orderId")`);
        await queryRunner.query(`ALTER TABLE "order" ADD CONSTRAINT "FK_318cc4bdeb61d336e3a01f4b767" FOREIGN KEY ("shopId") REFERENCES "shop"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "order" ADD CONSTRAINT "FK_caabe91507b3379c7ba73637b84" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "seed" ADD CONSTRAINT "FK_062dcf056d95d4e251dcf7699a4" FOREIGN KEY ("orderId") REFERENCES "order"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "seed" DROP CONSTRAINT "FK_062dcf056d95d4e251dcf7699a4"`);
        await queryRunner.query(`ALTER TABLE "order" DROP CONSTRAINT "FK_caabe91507b3379c7ba73637b84"`);
        await queryRunner.query(`ALTER TABLE "order" DROP CONSTRAINT "FK_318cc4bdeb61d336e3a01f4b767"`);
        await queryRunner.query(`ALTER TABLE "seed" DROP CONSTRAINT "UQ_062dcf056d95d4e251dcf7699a4"`);
        await queryRunner.query(`ALTER TABLE "seed" DROP COLUMN "orderId"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_7a9573d6a1fb982772a9123320"`);
        await queryRunner.query(`DROP TABLE "order"`);
        await queryRunner.query(`DROP TYPE "public"."order_status_enum"`);
    }

}
