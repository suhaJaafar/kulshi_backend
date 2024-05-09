import { ApiProperty } from "@nestjs/swagger";
import { OrderSnapshotBundleDto } from "./order-snapshot-bundle.dto";
import { OrderSnapshotServiceDto } from "./order-snapshot-service.dto";

export class OrderSnapshotDto {
  @ApiProperty()
  userId: string;

  @ApiProperty()
  shopId: string;

  @ApiProperty()
  shopName: string;

  @ApiProperty({ type: () => [OrderSnapshotServiceDto] })
  services: OrderSnapshotServiceDto[];

  @ApiProperty({ type: () => [OrderSnapshotBundleDto], nullable: true })
  bundles?: OrderSnapshotBundleDto[];
}
