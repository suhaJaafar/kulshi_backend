import { MigrationInterface, QueryRunner } from "typeorm";

export class ReturnEagerTrue1697236780559 implements MigrationInterface {
    name = 'ReturnEagerTrue1697236780559'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_e467bf43fc969a88e9eebb29e1"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_72aa0a9b34cd8c5a9390ee94f1"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_059e69c318702e93998f26d152"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_a0f3f1de3c7590ddf4299b6596"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_e12875dfb3b1d92d7d7c5377e2"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_8174eb35667132931ceb6fd808"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE INDEX "IDX_8174eb35667132931ceb6fd808" ON "user" ("roles") `);
        await queryRunner.query(`CREATE INDEX "IDX_e12875dfb3b1d92d7d7c5377e2" ON "user" ("email") `);
        await queryRunner.query(`CREATE INDEX "IDX_a0f3f1de3c7590ddf4299b6596" ON "user" ("gender") `);
        await queryRunner.query(`CREATE INDEX "IDX_059e69c318702e93998f26d152" ON "user" ("displayName") `);
        await queryRunner.query(`CREATE INDEX "IDX_72aa0a9b34cd8c5a9390ee94f1" ON "user" ("familyName") `);
        await queryRunner.query(`CREATE INDEX "IDX_e467bf43fc969a88e9eebb29e1" ON "user" ("givenName") `);
    }

}
