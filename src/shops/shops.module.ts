import { Module, forwardRef } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ShopsService } from "@app/services/shops.service";
import { Shop } from "@app/entities/shop.entity";
import { UsersService } from "@app/services/users.service";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { User } from "@app/entities/user.entity";
import { CloudinaryModule } from "@app/vendors/cloudinary";
import { CategoriesModule } from "../categories/categories.module";
import { ImagesModule } from "../images/images.module";
import { ShopsController } from "./controllers/shops.controller";
import { ShopFavoritesController } from "./controllers/shop-favorites.controller";
import { ViewsModule } from "../views/views.module";
import { PhoneNumbersModule } from "../phone-numbers/phone-numbers.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([Shop, User]),
    CloudinaryModule,
    CategoriesModule,
    ImagesModule,
    forwardRef(() => ViewsModule),
    PhoneNumbersModule,
  ],
  controllers: [ShopsController, ShopFavoritesController],
  providers: [ShopsService, UsersService, DbTransactionService],
  exports: [ShopsService],
})
export class ShopsModule {}
