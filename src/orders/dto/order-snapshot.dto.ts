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

  // FIXME: Using OrderSnapshotServiceDto as a type creates a runtime issue
  @ApiProperty({ type: Object, isArray: true })
  // @ApiProperty({ type: OrderSnapshotServiceDto, isArray: true, nullable: true })
  services: OrderSnapshotServiceDto[];

  @ApiProperty({ type: OrderSnapshotBundleDto, isArray: true, nullable: true })
  bundles?: OrderSnapshotBundleDto[];
}
