import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { BundlesService } from "@app/services/bundles.service";
import { Bundle } from "@app/entities/bundle.entity";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { BundlesController } from "./controllers/bundles.controller";
import { ShopsModule } from "../shops/shops.module";
import { ServicesModule } from "../services/services.module";
import { ViewsModule } from "../views/views.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([Bundle]),
    ShopsModule,
    ServicesModule,
    ViewsModule,
  ],
  controllers: [BundlesController],
  providers: [BundlesService, DbTransactionService],
  exports: [BundlesService],
})
export class BundlesModule {}
