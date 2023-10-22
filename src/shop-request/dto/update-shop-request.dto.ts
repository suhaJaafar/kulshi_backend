import { PartialType } from "@nestjs/swagger";
import { CreateShopRequestDto } from "./create-shop-request.dto";

export class UpdateShopRequestDto extends PartialType(CreateShopRequestDto) {}
