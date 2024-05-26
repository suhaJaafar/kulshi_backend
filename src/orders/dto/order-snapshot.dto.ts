import { ApiProperty } from "@nestjs/swagger";
import { OrderSnapshotBundleDto } from "./order-snapshot-bundle.dto";
import { OrderSnapshotServiceDto } from "./order-snapshot-service.dto";

export class OrderSnapshotDto {
  @ApiProperty()
  shopName: string;

  @ApiProperty({ type: OrderSnapshotServiceDto, isArray: true })
  services: OrderSnapshotServiceDto[];

  @ApiProperty({ type: OrderSnapshotBundleDto, isArray: true, nullable: true })
  bundles?: OrderSnapshotBundleDto[];
}
