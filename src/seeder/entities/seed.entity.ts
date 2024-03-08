import {
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Category } from "@app/entities/category.entity";
import { User } from "@app/entities/user.entity";
import { Shop } from "@app/entities/shop.entity";
import { KulImage } from "@app/entities/kul-image.entity";
import { Service } from "@app/entities/service.entity";
import { Bundle } from "@app/entities/bundle.entity";
import { OpeningHour } from "@app/entities/opening-hour.entity";
import { PhoneNumber } from "@app/entities/phone-number.entity";
import { KulUnit } from "@app/entities/unit.entity";
import { KulGeolocation } from "@app/entities/kul-geolocation.entity";
import { Order } from "src/orders/entities/order.entity";
import { ApiProperty } from "@nestjs/swagger";

@Entity()
export class Seed {
  @PrimaryGeneratedColumn()
  @ApiProperty({ type: "integer" })
  id: number;

  @JoinColumn()
  @OneToOne(() => Category, (category) => category.seed, {
    nullable: true,
    onDelete: "CASCADE",
    orphanedRowAction: "delete",
  })
  category?: Category;

  @JoinColumn()
  @OneToOne(() => User, (user) => user.seed, {
    nullable: true,
    onDelete: "CASCADE",
    orphanedRowAction: "delete",
  })
  user?: User;

  @JoinColumn()
  @OneToOne(() => Shop, (shop) => shop.seed, {
    nullable: true,
    onDelete: "CASCADE",
    orphanedRowAction: "delete",
  })
  shop?: Shop;

  @JoinColumn()
  @OneToOne(() => Service, (service) => service.seed, {
    nullable: true,
    onDelete: "CASCADE",
    orphanedRowAction: "delete",
  })
  service?: Service;

  @JoinColumn()
  @OneToOne(() => KulUnit, (unit) => unit.seed, {
    nullable: true,
    onDelete: "CASCADE",
    orphanedRowAction: "delete",
  })
  unit?: KulUnit;

  @JoinColumn()
  @OneToOne(() => Bundle, (bundle) => bundle.seed, {
    nullable: true,
    onDelete: "CASCADE",
    orphanedRowAction: "delete",
  })
  bundle?: Bundle;

  @JoinColumn()
  @OneToOne(() => KulImage, (image) => image.seed, {
    nullable: true,
    onDelete: "CASCADE",
    orphanedRowAction: "delete",
  })
  image?: KulImage;

  @JoinColumn()
  @OneToOne(() => OpeningHour, (openingHour) => openingHour.seed, {
    nullable: true,
    onDelete: "CASCADE",
    orphanedRowAction: "delete",
  })
  openingHour?: OpeningHour;

  @JoinColumn()
  @OneToOne(() => PhoneNumber, (phoneNumber) => phoneNumber.seed, {
    nullable: true,
    onDelete: "CASCADE",
    orphanedRowAction: "delete",
  })
  phoneNumber?: PhoneNumber;

  @JoinColumn()
  @OneToOne(() => KulGeolocation, (location) => location.seed, {
    nullable: true,
    onDelete: "CASCADE",
    orphanedRowAction: "delete",
  })
  location?: KulGeolocation;

  @JoinColumn()
  @OneToOne(() => Order, (order) => order.seed, {
    nullable: true,
    onDelete: "CASCADE",
    orphanedRowAction: "delete",
  })
  order?: Order;

  @CreateDateColumn()
  createdAt: Date;

  static create(data?: Omit<Seed, "id" | "createdAt">) {
    const seed = new Seed();
    Object.assign(seed, data ?? {});
    return seed;
  }
}
