import { Bundle } from "@app/entities/bundle.entity";
import { Service } from "@app/entities/service.entity";

export interface SnapshotInterface {
  user: string;
  shopId: string;
  shopName: string;
  services: Service[] | undefined;
  bundles: Bundle[] | undefined;
}
