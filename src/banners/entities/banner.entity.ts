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
import { Status } from '../enums';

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

  @Column({ type: 'enum', enum: Status, default: Status.DEACTIVATE })
  @ApiProperty({ enum: Status, default: Status.DEACTIVATE })
  status: Status;

  @Column({ type: 'timestamp', nullable: true })
  @ApiProperty({ type: Date, nullable: true })
  startDate: Date;

  @Column({ type: 'timestamp', nullable: true })
  @ApiProperty({ type: Date, nullable: true })
  expireDate: Date;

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
