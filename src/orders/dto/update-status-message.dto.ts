import { PickType } from "@nestjs/swagger";
import { Order } from "../entities/order.entity";

export class UpdateSatusMessageDto extends PickType(Order, ["statusMessage"]) {}
