import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { FaqService } from "@app/services/faq.service";
import { Faq } from "@app/entities/faq.entity";
import { FaqController } from "./controllers/faq.controller";

@Module({
  imports: [TypeOrmModule.forFeature([Faq])],
  controllers: [FaqController],
  providers: [FaqService],
  exports: [FaqService],
})
export class FaqModule {}
