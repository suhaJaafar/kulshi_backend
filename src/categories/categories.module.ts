import { Category } from "@app/entities/category.entity";
import { KulImage } from "@app/entities/kul-image.entity";
import { Shop } from "@app/entities/shop.entity";
import { CategoriesService } from "@app/services/categories.service";
import { Module, forwardRef } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ViewsModule } from "src/views/views.module";
import { CategoriesController } from "./controllers/categories.controller";

@Module({
  imports: [
    TypeOrmModule.forFeature([Category, KulImage, Shop]),
    forwardRef(() => ViewsModule),
  ],
  controllers: [CategoriesController],
  providers: [CategoriesService],
  exports: [CategoriesService],
})
export class CategoriesModule {}
