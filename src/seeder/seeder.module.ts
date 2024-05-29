import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { SeederService } from "@app/services/seeder.service";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { Seed } from "@app/entities/seed.entity";
import { UsersModule } from "../users/users.module";
import { UnitsModule } from "../units/units.module";
import { ImagesModule } from "../images/images.module";
import { CategoriesModule } from "../categories/categories.module";
import { SeederController } from "./controllers/seeder.controller";
import { EventsModule } from "../events/events.module";
import { ChatMessage } from "@app/entities/chat-message.entity";

@Module({
  imports: [
    UsersModule,
    UnitsModule,
    ImagesModule,
    CategoriesModule,
    EventsModule,
    TypeOrmModule.forFeature([Seed, ChatMessage]),
  ],
  providers: [SeederService, DbTransactionService],
  controllers: [SeederController],
  exports: [SeederService],
})
export class SeederModule {}
