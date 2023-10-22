import { Module } from "@nestjs/common";
import { SeederService } from "./seeder.service";
import { SeederController } from "./seeder.controller";
import { DbTransactionService } from "../../common/services/db-transaction";
import { UsersModule } from "../../users/users.module";
import { UnitsModule } from "../../units/units.module";
import { ImagesModule } from "../../images/images.module";
import { CategoriesModule } from "../../categories/categories.module";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Seed } from "./entities/seed.entity";

@Module({
  imports: [
    UsersModule,
    UnitsModule,
    ImagesModule,
    CategoriesModule,
    TypeOrmModule.forFeature([Seed]),
  ],
  providers: [SeederService, DbTransactionService],
  controllers: [SeederController],
  exports: [SeederService],
})
export class SeederModule {}
