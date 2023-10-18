import { MigrationInterface, QueryRunner } from "typeorm";

export class AddedIndexing1697627575776 implements MigrationInterface {
    name = 'AddedIndexing1697627575776'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE INDEX "IDX_f0640e30fef1d175426d80dbc1" ON "shop" ("name") `);
        await queryRunner.query(`CREATE INDEX "IDX_80124e956374f811eab242ffe3" ON "shop" ("bio") `);
        await queryRunner.query(`CREATE INDEX "IDX_9026e97db1f024677bf715f8fc" ON "shop" ("description") `);
        await queryRunner.query(`CREATE INDEX "IDX_354ee0efd4427351f143807205" ON "shop" ("active") `);
        await queryRunner.query(`CREATE INDEX "idx_user" ON "shop" ("userId") `);
        await queryRunner.query(`CREATE INDEX "IDX_7806a14d42c3244064b4a1706c" ON "service" ("name") `);
        await queryRunner.query(`CREATE INDEX "IDX_f5774f4a07f9c64d521b0ee2e5" ON "service" ("summary") `);
        await queryRunner.query(`CREATE INDEX "IDX_14f53a246e8a2e7b00057d5c84" ON "service" ("description") `);
        await queryRunner.query(`CREATE INDEX "IDX_1b90f09fa1b9387b41685191ce" ON "bundle" ("name") `);
        await queryRunner.query(`CREATE INDEX "IDX_33255f06709a2f190f01c83bc9" ON "bundle" ("description") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_33255f06709a2f190f01c83bc9"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_1b90f09fa1b9387b41685191ce"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_14f53a246e8a2e7b00057d5c84"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_f5774f4a07f9c64d521b0ee2e5"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_7806a14d42c3244064b4a1706c"`);
        await queryRunner.query(`DROP INDEX "public"."idx_user"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_354ee0efd4427351f143807205"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_9026e97db1f024677bf715f8fc"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_80124e956374f811eab242ffe3"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_f0640e30fef1d175426d80dbc1"`);
    }

}
