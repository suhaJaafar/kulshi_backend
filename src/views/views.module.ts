import { Module, forwardRef } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ViewsService } from "./services/views.service";
import { PlatformViewsController } from "./controllers/views.controller";
import { PlatformView } from "./entities/view.entity";
import { ViewStatusJob } from "./cronjobs/view-status.job";
import { ShopsModule } from "src/shops/shops.module";
import { Shop } from "@app/entities/shop.entity";
import { Category } from "@app/entities/category.entity";
import { CategoriesModule } from "src/categories/categories.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([PlatformView, Shop, Category]),
    forwardRef(() => ShopsModule),
    CategoriesModule,
  ],

  controllers: [PlatformViewsController],
  providers: [ViewsService, ViewStatusJob],
  exports: [ViewsService],
})
export class ViewsModule {}
