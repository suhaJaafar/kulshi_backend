import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Image } from '../../images/entities/image.entity';

@Entity()
export class Banner {
  @PrimaryGeneratedColumn('uuid')
  @ApiProperty({ format: 'uuid' })
  id: string;

  @Column()
  @ApiProperty({ example: 'Banner Title' })
  title: string;

  @Column({ type: 'text' })
  @ApiProperty({ example: 'Short Description' })
  shortDes: string;

  @Column({ type: 'text' })
  @ApiProperty({ example: 'Long Description' })
  longDes: string;

  @OneToOne(() => Image, { cascade: true })
  @JoinColumn()
  @ApiProperty({ type: () => Image })
  cover: Image;

  @JoinColumn()
  @OneToMany(() => Image, (image) => image.banner)
  @ApiProperty({ type: () => Image })
  images: Image[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
