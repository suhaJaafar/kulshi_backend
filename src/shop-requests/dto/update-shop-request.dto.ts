import { PartialType } from "@nestjs/swagger";
import { CreateShopRequestDto } from "@app/dto/create-shop-request.dto";

export class UpdateShopRequestDto extends PartialType(CreateShopRequestDto) {}
