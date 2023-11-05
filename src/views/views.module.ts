import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ViewsService } from "./services/views.service";
import { PlatformViewsController } from "./controllers/views.controller";
import { PlatformView } from "./entities/view.entity";

@Module({
  imports: [TypeOrmModule.forFeature([PlatformView])],

  controllers: [PlatformViewsController],
  providers: [ViewsService],
  exports: [ViewsService],
})
export class ViewsModule {}
