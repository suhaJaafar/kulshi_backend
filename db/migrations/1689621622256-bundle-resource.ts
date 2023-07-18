import { MigrationInterface, QueryRunner } from "typeorm";

export class BundleResource1689621622256 implements MigrationInterface {
    name = 'BundleResource1689621622256'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "bundle" ("id" SERIAL NOT NULL, "name" character varying NOT NULL, "description" character varying NOT NULL, "price" integer NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "unitId" integer, "shopId" uuid, CONSTRAINT "PK_637e3f87e837d6532109c198dea" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "bundle_services_service" ("bundleId" integer NOT NULL, "serviceId" integer NOT NULL, CONSTRAINT "PK_366a42e8e3acf505d5228cc2c9b" PRIMARY KEY ("bundleId", "serviceId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_c5e46dc1fe5aa9e4f24795285b" ON "bundle_services_service" ("bundleId") `);
        await queryRunner.query(`CREATE INDEX "IDX_6f489377a245ee9c431b741bcd" ON "bundle_services_service" ("serviceId") `);
        await queryRunner.query(`ALTER TABLE "bundle" ADD CONSTRAINT "FK_12a922546237222175a4addcce9" FOREIGN KEY ("unitId") REFERENCES "unit"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "bundle" ADD CONSTRAINT "FK_dbb74f966d59444eb6affb79c72" FOREIGN KEY ("shopId") REFERENCES "shop"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "bundle_services_service" ADD CONSTRAINT "FK_c5e46dc1fe5aa9e4f24795285b4" FOREIGN KEY ("bundleId") REFERENCES "bundle"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "bundle_services_service" ADD CONSTRAINT "FK_6f489377a245ee9c431b741bcd1" FOREIGN KEY ("serviceId") REFERENCES "service"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "bundle_services_service" DROP CONSTRAINT "FK_6f489377a245ee9c431b741bcd1"`);
        await queryRunner.query(`ALTER TABLE "bundle_services_service" DROP CONSTRAINT "FK_c5e46dc1fe5aa9e4f24795285b4"`);
        await queryRunner.query(`ALTER TABLE "bundle" DROP CONSTRAINT "FK_dbb74f966d59444eb6affb79c72"`);
        await queryRunner.query(`ALTER TABLE "bundle" DROP CONSTRAINT "FK_12a922546237222175a4addcce9"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_6f489377a245ee9c431b741bcd"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_c5e46dc1fe5aa9e4f24795285b"`);
        await queryRunner.query(`DROP TABLE "bundle_services_service"`);
        await queryRunner.query(`DROP TABLE "bundle"`);
    }

}
