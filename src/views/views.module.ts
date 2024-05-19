import { Category } from "@app/entities/category.entity";
import { Shop } from "@app/entities/shop.entity";
import { Module, forwardRef } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { CategoriesModule } from "src/categories/categories.module";
import { ShopsModule } from "src/shops/shops.module";
import { PlatformViewsController } from "./controllers/views.controller";
import { ViewStatusJob } from "./cronjobs/view-status.job";
import { PlatformView } from "./entities/view.entity";
import { ViewsService } from "./services/views.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([PlatformView, Shop, Category]),
    forwardRef(() => ShopsModule),
    forwardRef(() => CategoriesModule),
  ],

  controllers: [PlatformViewsController],
  providers: [ViewsService, ViewStatusJob],
  exports: [ViewsService],
})
export class ViewsModule {}
