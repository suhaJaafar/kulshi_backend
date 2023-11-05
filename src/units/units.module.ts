import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { UnitsService } from "@app/services/units.service";
import { KulUnit } from "@app/entities/unit.entity";
import { Service } from "@app/entities/service.entity";
import { UnitsController } from "./controllers/units.controller";

@Module({
  imports: [TypeOrmModule.forFeature([KulUnit, Service])],
  controllers: [UnitsController],
  providers: [UnitsService],
  exports: [UnitsService],
})
export class UnitsModule {}
