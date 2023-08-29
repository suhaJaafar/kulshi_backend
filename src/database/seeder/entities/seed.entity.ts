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
import { Unit } from '../../../units/entities/unit.entity';
import { KulImage } from '../../../images/entities/kul-image.entity';

@Entity()
export class Seed {
  @PrimaryGeneratedColumn()
  id: number;

  @JoinColumn()
  @OneToOne(() => Category, (category) => category.id, {
    nullable: true,
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  category: Category;

  @JoinColumn()
  @OneToOne(() => User, (user) => user.id, {
    nullable: true,
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  user: User | null;

  @JoinColumn()
  @OneToOne(() => Shop, (shop) => shop.id, {
    nullable: true,
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  shop: Shop | null;

  @JoinColumn()
  @OneToOne(() => Unit, (unit) => unit.id, {
    nullable: true,
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  unit: Unit | null;

  @JoinColumn()
  @OneToOne(() => KulImage, (image) => image.id, {
    nullable: true,
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  image: KulImage | null;

  @CreateDateColumn()
  createdAt: Date;

  static create(data: Partial<Omit<Seed, 'id' | 'createdAt'>>) {
    const seed = new Seed();
    Object.assign(seed, data);
    return seed;
  }
}
