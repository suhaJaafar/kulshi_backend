import {
  AfterLoad,
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinTable,
  ManyToMany,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { ApiProperty } from "@nestjs/swagger";
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";
import { UserGender, UserRole } from "@app/enums";
import { KulImage } from "@app/entities/kul-image.entity";
import { GoogleAccount } from "@app/entities/google-account.entity";
import { Shop } from "@app/entities/shop.entity";
import { PhoneNumber } from "@app/entities/phone-number.entity";
import { KulGeolocation } from "@app/entities/kul-geolocation.entity";
import { Seed } from "@app/entities/seed.entity";
import { ShopRequest } from "@app/entities/shop-request.entity";
import { FacebookAccount } from "@app/entities/facebook-account.entity";
import { Order } from "@app/entities/order.entity";
import { ChatConversation } from "@app/entities/chat-conversation.entity";
import { ChatMessage } from "@app/entities/chat-message.entity";
import { AppleAccount } from "@app/entities/apple-account.entity";
import { Notification } from "../../notifications/entities/notification.entity";

type Relations = keyof Pick<
  User,
  | "shop"
  | "googleAccount"
  | "phoneNumber"
  | "seed"
  | "location"
  | "image"
  | "favoriteShops"
  | "chatConversations"
  | "chatMessages"
>;
type PartialRelations = Partial<Pick<User, Relations>>;
type CreateOmittedParams = keyof Pick<
  User,
  "roles" | "displayName" | "location"
>;

@Entity()
export class User {
  @PrimaryGeneratedColumn("uuid")
  @ApiProperty({ format: "uuid" })
  id: string;

  @Column()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: "John" })
  givenName: string;

  @Column({ nullable: true })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: "Doe", nullable: true })
  familyName?: string;

  @ApiProperty({ example: "John Doe" })
  displayName: string;

  @Column({
    type: "enum",
    enum: UserGender,
    default: UserGender.None,
  })
  @IsOptional()
  @IsEnum(UserGender)
  @ApiProperty({ enum: UserGender, enumName: "UserGender" })
  gender: UserGender;

  @Column({ nullable: true })
  @IsOptional()
  @IsEmail()
  @ApiProperty({ format: "email", nullable: true })
  email?: string;

  @Column({
    type: "enum",
    enum: UserRole,
    array: true,
    default: [UserRole.User],
  })
  @ApiProperty({ enum: UserRole, isArray: true, default: [UserRole.User] })
  roles: UserRole[];

  @OneToOne(() => GoogleAccount, (googleAccount) => googleAccount.user, {
    cascade: true,
    nullable: true,
  })
  googleAccount?: GoogleAccount;

  @OneToOne(() => FacebookAccount, (facebookAccount) => facebookAccount.user, {
    cascade: true,
    nullable: true,
  })
  facebookAccount?: FacebookAccount;

  @OneToOne(() => AppleAccount, (appleAccount) => appleAccount.user, {
    cascade: true,
    nullable: true,
  })
  appleAccount?: AppleAccount;

  @OneToOne(() => KulImage, (image) => image.user, {
    cascade: true,
    nullable: true,
  })
  @ApiProperty({ type: () => KulImage, nullable: true })
  image?: KulImage;

  @OneToOne(() => Shop, (shop) => shop.user, {
    cascade: true,
    nullable: true,
  })
  @ApiProperty({ type: () => Shop, nullable: true })
  shop?: Shop;

  @OneToOne(() => PhoneNumber, (phoneNumber) => phoneNumber.user, {
    cascade: true,
    nullable: true,
  })
  @ApiProperty({ type: () => PhoneNumber, nullable: true })
  phoneNumber?: PhoneNumber;

  @OneToOne(() => ShopRequest, (requestShop) => requestShop.user, {
    cascade: true,
    nullable: true,
  })
  shopRequest?: ShopRequest;

  @OneToOne(() => Seed, (seed) => seed.user, {
    cascade: true,
    nullable: true,
  })
  seed?: Seed;

  @OneToOne(() => KulGeolocation, (location) => location.user, {
    cascade: true,
    nullable: true,
  })
  @ApiProperty({ type: () => KulGeolocation, nullable: true })
  location?: KulGeolocation;

  @JoinTable({ name: "favorite_shops" })
  @ManyToMany(() => Shop, { nullable: true })
  favoriteShops?: Shop[];

  @OneToMany(() => Order, (order) => order.user, {
    nullable: true,
  })
  orders?: Order[];
  @OneToMany(() => ChatConversation, (conversation) => conversation.user, {
    nullable: true,
    cascade: true,
  })
  chatConversations?: ChatConversation[];

  @OneToMany(() => ChatMessage, (message) => message.user, {
    nullable: true,
    cascade: true,
  })
  chatMessages?: ChatMessage[];

  @OneToMany(() => Notification, (notification) => notification.user, {
    nullable: true,
    cascade: true,
  })
  fcmTokens?: Notification[];

  @CreateDateColumn()
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty()
  updatedAt: Date;

  @DeleteDateColumn({ default: null })
  deletedAt: Date | null;

  static create(
    data: Omit<User, ExcludedEntityFields | CreateOmittedParams | Relations> &
      PartialRelations,
  ): User {
    const user = new User();
    Object.assign(user, data);
    return user;
  }

  @AfterLoad()
  prepare() {
    this.displayName = this.familyName
      ? `${this.givenName} ${this.familyName}`
      : this.givenName;
  }
}
