import { Module } from "@nestjs/common";
import { ShopsService } from "./shops.service";
import { ShopsController } from "./shops.controller";
import { Shop } from "./entities/shop.entity";
import { TypeOrmModule } from "@nestjs/typeorm";
import { UsersService } from "../users/users.service";
import { DbTransactionService } from "../common/services/db-transaction";
import { CloudinaryModule } from "../external-vendors/cloudinary/cloudinary.module";
import { CategoriesModule } from "../categories/categories.module";
import { ImagesModule } from "../images/images.module";
import { User } from "../users/entities/user.entity";
import { ShopFavoritesController } from "./controllers/shop-favorites.controller";

@Module({
  imports: [
    TypeOrmModule.forFeature([Shop, User]),
    CloudinaryModule,
    CategoriesModule,
    ImagesModule,
  ],
  controllers: [ShopsController, ShopFavoritesController],
  providers: [ShopsService, UsersService, DbTransactionService],
  exports: [ShopsService],
})
export class ShopsModule {}
