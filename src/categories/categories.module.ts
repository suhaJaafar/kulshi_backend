import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { CategoriesService } from "@app/services/categories.service";
import { Category } from "@app/entities/category.entity";
import { KulImage } from "@app/entities/kul-image.entity";
import { CategoriesController } from "./controllers/categories.controller";

@Module({
  imports: [TypeOrmModule.forFeature([Category, KulImage])],
  controllers: [CategoriesController],
  providers: [CategoriesService],
  exports: [CategoriesService],
})
export class CategoriesModule {}
