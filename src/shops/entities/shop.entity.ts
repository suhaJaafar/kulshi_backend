import { ApiProperty } from "@nestjs/swagger";
import {
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";
import {
  AfterLoad,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  JoinTable,
  ManyToMany,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { User } from "@app/entities/user.entity";
import { KulImage } from "@app/entities/kul-image.entity";
import { PhoneNumber } from "@app/entities/phone-number.entity";
import { OpeningHour } from "@app/entities/opening-hour.entity";
import { Bundle } from "@app/entities/bundle.entity";
import { Service } from "@app/entities/service.entity";
import { Category } from "@app/entities/category.entity";
import { Seed } from "@app/entities/seed.entity";
import { KulGeolocation } from "@app/entities/kul-geolocation.entity";
import { PlatformView } from "@app/entities/view.entity";
import { ChatConversation } from "@app/entities/chat-conversation.entity";
import { ChatMessage } from "@app/entities/chat-message.entity";

type Relations = keyof Pick<
  Shop,
  | "images"
  | "user"
  | "openingHours"
  | "phoneNumbers"
  | "categories"
  | "services"
  | "bundles"
  | "seed"
  | "location"
  | "chatConversations"
  | "chatMessages"
>;
type PartialRelations = Partial<Pick<Shop, Relations>>;

@Entity()
export class Shop {
  @PrimaryGeneratedColumn("uuid")
  @ApiProperty({ format: "uuid" })
  id: string;

  @Column()
  @Index()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: "Shop Name" })
  name: string;

  @Column({ type: "text" })
  @Index()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: "Shop Bio" })
  bio: string;

  @Column({ type: "text" })
  @IsString()
  @Index()
  @IsNotEmpty()
  @ApiProperty({ example: "Shop Description" })
  description: string;

  @Column({ default: false })
  @Index()
  @ApiProperty({ default: false })
  active: boolean;

  @Column({ nullable: true })
  @IsInt()
  @ApiProperty({ nullable: true })
  coverId?: number;

  @JoinColumn()
  @Index("idx_user", ["user"])
  @OneToOne(() => User, (user) => user.shop, {
    onDelete: "CASCADE",
    orphanedRowAction: "delete",
    nullable: true,
  })
  @ApiProperty({ type: () => User, nullable: true })
  user?: User;

  @OneToMany(() => KulImage, (image) => image.shop, {
    cascade: true,
    nullable: true,
    eager: true,
  })
  @ApiProperty({ type: () => [KulImage], nullable: true })
  images?: KulImage[];

  @OneToMany(() => OpeningHour, (openingHour) => openingHour.shop, {
    cascade: true,
    nullable: true,
    eager: true,
  })
  @ApiProperty({ type: () => [OpeningHour], nullable: true })
  openingHours?: OpeningHour[];

  @OneToMany(() => Service, (service) => service.shop, {
    cascade: true,
    nullable: true,
    eager: true,
  })
  @ApiProperty({ type: () => [Service], nullable: true })
  services?: Service[];

  @OneToMany(() => Bundle, (bundle) => bundle.shop, {
    cascade: true,
    nullable: true,
    eager: true,
  })
  @ApiProperty({ type: () => [Bundle], nullable: true })
  bundles?: Bundle[];

  @JoinTable()
  @ManyToMany(() => Category, { eager: true })
  @ApiProperty({ type: () => [Category] })
  categories: Category[];

  @OneToMany(() => PhoneNumber, (phoneNumber) => phoneNumber.shop, {
    cascade: true,
    nullable: true,
    eager: true,
  })
  @ApiProperty({ type: () => [PhoneNumber], nullable: true })
  phoneNumbers?: PhoneNumber[];

  @Column({ nullable: true })
  @IsEmail()
  @IsOptional()
  @ApiProperty({ nullable: true, format: "email" })
  email?: string;

  @OneToOne(() => Seed, (seed) => seed.shop, { cascade: true, nullable: true })
  seed?: Seed;

  @OneToOne(() => KulGeolocation, (location) => location.shop, {
    cascade: true,
    nullable: true,
    eager: true,
  })
  @ApiProperty({ type: () => KulGeolocation, nullable: true })
  location?: KulGeolocation;

  @OneToMany(() => ChatConversation, (conversation) => conversation.shop, {
    cascade: true,
    nullable: true,
  })
  chatConversations?: ChatConversation[];

  @OneToMany(() => ChatMessage, (message) => message.shop, {
    cascade: true,
    nullable: true,
  })
  chatMessages?: ChatMessage[];

  @OneToMany(() => PlatformView, (view) => view.shop, {
    cascade: true,
    nullable: true,
  })
  view?: PlatformView[];

  @Column({ nullable: true })
  @ApiProperty({ nullable: true })
  approvedAt?: Date;

  @Column({ nullable: true })
  @ApiProperty({ nullable: true, required: true })
  requestedAt?: Date;

  @CreateDateColumn()
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty()
  updatedAt: Date;

  static create(
    data: Omit<Shop, ExcludedEntityFields | Relations> & PartialRelations,
  ) {
    const shop = new Shop();
    Object.assign(shop, data);
    return shop;
  }

  @AfterLoad()
  setDefaultValues() {
    if (!this.images) this.images = [];
    if (!this.services) this.services = [];
    if (!this.bundles) this.bundles = [];
    if (!this.phoneNumbers) this.phoneNumbers = [];
    if (!this.openingHours) this.openingHours = [];
    if (!this.categories) this.categories = [];
  }
}
