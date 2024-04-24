import { BundleOrderDto } from "./bundle-order.dto";
import { ServiceOrderDto } from "./service-order.dto";

export interface SnapshotInterface {
    user: string;
    shopId: string;
    shopName: string;
    services: ServiceOrderDto[];
    bundles: BundleOrderDto[];
  }