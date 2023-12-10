import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { FaqService } from "@app/services/faq.service";
import { Faq } from "@app/entities/faq.entity";
import { FaqController } from "./controllers/faq.controller";
import { CategoriesModule } from "src/categories/categories.module";

@Module({
  imports: [TypeOrmModule.forFeature([Faq]), CategoriesModule],
  controllers: [FaqController],
  providers: [FaqService],
  exports: [FaqService],
})
export class FaqModule {}
