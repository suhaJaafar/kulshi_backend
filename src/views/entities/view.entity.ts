import { ApiProperty } from "@nestjs/swagger";
import {
  CreateDateColumn,
  Entity,
  Index,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Shop } from "@app/entities/shop.entity";
import { Service } from "@app/entities/service.entity";
import { Bundle } from "@app/entities/bundle.entity";
import { Category } from "@app/entities/category.entity";

type Relations = keyof Pick<
  PlatformView,
  "shop" | "service" | "bundle" | "category"
>;
type PartialRelations = Partial<Pick<PlatformView, Relations>>;

@Entity({ name: "view" })
export class PlatformView {
  @PrimaryGeneratedColumn()
  @ApiProperty({ type: "integer" })
  id: number;

  @ManyToOne(() => Shop, (shop) => shop.views, {
    onDelete: "CASCADE",
    orphanedRowAction: "delete",
  })
  @Index("idx_shop_views", ["shopId"])
  shop: Shop;

  @ManyToOne(() => Service, (service) => service.view, {
    onDelete: "CASCADE",
    orphanedRowAction: "delete",
  })
  @Index("idx_service_views", ["serviceId"])
  service: Service;

  @ManyToOne(() => Bundle, (bundle) => bundle.view, {
    onDelete: "CASCADE",
    orphanedRowAction: "delete",
  })
  @Index("idx_bundle_views", ["bundleId"])
  bundle: Bundle;

  @ManyToOne(() => Category, (category) => category.views, {
    onDelete: "CASCADE",
    orphanedRowAction: "delete",
  })
  @Index("idx_category_views", ["categoryId"])
  category: Category;

  @CreateDateColumn()
  @ApiProperty({ example: "2023-07-01T19:15:54.052Z" })
  createdAt: Date;

  static create(
    data: Omit<PlatformView, ExcludedEntityFields | Relations> &
      PartialRelations,
  ) {
    const view = new PlatformView();
    Object.assign(view, data);
    return view;
  }
}
