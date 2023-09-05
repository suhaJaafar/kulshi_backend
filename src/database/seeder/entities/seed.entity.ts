import {
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Category } from '../../../categories/entities/category.entity';
import { User } from '../../../users/entities/user.entity';
import { Shop } from '../../../shops/entities/shop.entity';
import { KulImage } from '../../../images/entities/kul-image.entity';
import { Service } from '../../../services/entities/service.entity';
import { Bundle } from '../../../bundles/entities/bundle.entity';
import { OpeningHour } from '../../../opening-hours/entities/opening-hour.entity';
import { PhoneNumber } from '../../../phone-numbers/entities/phone-number.entity';
import { KulUnit } from '../../../units/entities/unit.entity';
import { KulGeolocation } from '../../../geolocation/entities/kul-geolocation.entity';

@Entity()
export class Seed {
  @PrimaryGeneratedColumn()
  id: number;

  @JoinColumn()
  @OneToOne(() => Category, (category) => category.seed, {
    nullable: true,
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  category: Category;

  @JoinColumn()
  @OneToOne(() => User, (user) => user.seed, {
    nullable: true,
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  user: User | null;

  @JoinColumn()
  @OneToOne(() => Shop, (shop) => shop.seed, {
    nullable: true,
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  shop: Shop | null;

  @JoinColumn()
  @OneToOne(() => Service, (service) => service.seed, {
    nullable: true,
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  service: Service | null;

  @JoinColumn()
  @OneToOne(() => KulUnit, (unit) => unit.seed, {
    nullable: true,
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  unit: KulUnit | null;

  @JoinColumn()
  @OneToOne(() => Bundle, (bundle) => bundle.seed, {
    nullable: true,
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  bundle: Bundle | null;

  @JoinColumn()
  @OneToOne(() => KulImage, (image) => image.seed, {
    nullable: true,
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  image: KulImage | null;

  @JoinColumn()
  @OneToOne(() => OpeningHour, (openingHour) => openingHour.seed, {
    nullable: true,
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  openingHour: OpeningHour | null;

  @JoinColumn()
  @OneToOne(() => PhoneNumber, (phoneNumber) => phoneNumber.seed, {
    nullable: true,
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  phoneNumber: PhoneNumber | null;

  @JoinColumn()
  @OneToOne(() => KulGeolocation, (location) => location.seed, {
    nullable: true,
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  location: KulGeolocation | null;

  @CreateDateColumn()
  createdAt: Date;

  static create(data?: Partial<Omit<Seed, 'id' | 'createdAt'>>) {
    const seed = new Seed();
    Object.assign(seed, data ?? {});
    return seed;
  }
}
