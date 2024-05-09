import { ApiProperty } from "@nestjs/swagger";
import { OrderSnapshotServiceDto } from "./order-snapshot-service.dto";
import { OrderSnapshotBundleDto } from "./order-snapshot-bundle.dto";

export class OrderSnapshotDto {
  @ApiProperty()
  userId: string;

  @ApiProperty()
  shopId: string;

  @ApiProperty()
  shopName: string;

  @ApiProperty({ type: OrderSnapshotServiceDto, isArray: true })
  services: OrderSnapshotServiceDto[];

  @ApiProperty({ type: OrderSnapshotBundleDto, isArray: true, nullable: true })
  bundles?: OrderSnapshotBundleDto[];
}
