import { MigrationInterface, QueryRunner } from "typeorm";

export class ChatMessagesAndConversations1705779784069 implements MigrationInterface {
    name = 'ChatMessagesAndConversations1705779784069'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."chat_message_sendertype_enum" AS ENUM('USER', 'SHOP')`);
        await queryRunner.query(`CREATE TABLE "chat_message" ("id" SERIAL NOT NULL, "senderType" "public"."chat_message_sendertype_enum" NOT NULL, "content" character varying, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "senderId" uuid, "conversationId" integer, CONSTRAINT "PK_3cc0d85193aade457d3077dd06b" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."chat_conversation_closedby_enum" AS ENUM('USER', 'SHOP')`);
        await queryRunner.query(`CREATE TABLE "chat_conversation" ("id" SERIAL NOT NULL, "closedBy" "public"."chat_conversation_closedby_enum", "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "userId" uuid, "shopId" uuid, CONSTRAINT "UQ_722ac3bcdc7c77e4fa7536cd2a3" UNIQUE ("userId", "shopId"), CONSTRAINT "PK_0c5b7697e69f674eb983b1e83cc" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_852b21e3db21a00b6cfb5b9fa0" ON "chat_conversation" ("closedBy") `);
        await queryRunner.query(`ALTER TABLE "image" ADD "chatMessageId" integer`);
        await queryRunner.query(`ALTER TABLE "chat_message" ADD CONSTRAINT "FK_a2be22c99b34156574f4e02d0a0" FOREIGN KEY ("senderId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "chat_message" ADD CONSTRAINT "FK_71d77a16df3f16e830d645f31f6" FOREIGN KEY ("conversationId") REFERENCES "chat_conversation"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "chat_conversation" ADD CONSTRAINT "FK_aaa70476dbb225d969deacfc2c4" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "chat_conversation" ADD CONSTRAINT "FK_0bada3e50617e58c28d692df2d3" FOREIGN KEY ("shopId") REFERENCES "shop"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "image" ADD CONSTRAINT "FK_336e5ed733e9e68308e034ee850" FOREIGN KEY ("chatMessageId") REFERENCES "chat_message"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "image" DROP CONSTRAINT "FK_336e5ed733e9e68308e034ee850"`);
        await queryRunner.query(`ALTER TABLE "chat_conversation" DROP CONSTRAINT "FK_0bada3e50617e58c28d692df2d3"`);
        await queryRunner.query(`ALTER TABLE "chat_conversation" DROP CONSTRAINT "FK_aaa70476dbb225d969deacfc2c4"`);
        await queryRunner.query(`ALTER TABLE "chat_message" DROP CONSTRAINT "FK_71d77a16df3f16e830d645f31f6"`);
        await queryRunner.query(`ALTER TABLE "chat_message" DROP CONSTRAINT "FK_a2be22c99b34156574f4e02d0a0"`);
        await queryRunner.query(`ALTER TABLE "image" DROP COLUMN "chatMessageId"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_852b21e3db21a00b6cfb5b9fa0"`);
        await queryRunner.query(`DROP TABLE "chat_conversation"`);
        await queryRunner.query(`DROP TYPE "public"."chat_conversation_closedby_enum"`);
        await queryRunner.query(`DROP TABLE "chat_message"`);
        await queryRunner.query(`DROP TYPE "public"."chat_message_sendertype_enum"`);
    }

}
