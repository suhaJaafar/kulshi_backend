import { ApiProperty } from "@nestjs/swagger";
import { IsArray, IsUUID, isUUID } from "class-validator";
import { ServiceOrderDto } from "./service-order.dto";
import { BundleOrderDto } from "./bundle-order.dto";

export class OrderSnapshot {

    @ApiProperty({ })
    @IsUUID()
    userId: string;

    @ApiProperty({ })
    @IsUUID()
    shopId: string;

    @ApiProperty({ })
    shopName: string;

    @ApiProperty()
    @IsArray()
    services: ServiceOrderDto[];

    @ApiProperty()
    @IsArray()
    bundles: BundleOrderDto[];
}