import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { KulImage } from '../../images/entities/kul-image.entity';
import { IsBoolean, IsDate, IsString } from 'class-validator';

@Entity()
export class Banner {
  @PrimaryGeneratedColumn()
  @ApiProperty({ type: Number })
  id: number;

  @Column()
  @IsString()
  @ApiProperty({ example: 'Banner Title' })
  title: string;

  @Column({ type: 'text' })
  @IsString()
  @ApiProperty({ example: 'Short Description' })
  summary: string;

  @Column({ type: 'text' })
  @IsString()
  @ApiProperty({ example: 'Long Description' })
  content: string;

  @Column({ default: false })
  @IsBoolean()
  @ApiProperty({ default: false })
  active: boolean;

  @Column()
  @IsDate()
  @ApiProperty({ type: Date })
  startAt: Date;

  @Column()
  @IsDate()
  @ApiProperty({ type: Date })
  expireAt: Date;

  @OneToOne(() => KulImage, {
    nullable: true,
    cascade: true,
    orphanedRowAction: 'delete',
  })
  @JoinColumn()
  @ApiProperty({ type: () => KulImage, nullable: true })
  cover?: KulImage | null;

  @CreateDateColumn()
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty()
  updatedAt: Date;

  static create(data: Omit<Banner, ExcludedEntityFields>) {
    const entity = new Banner();
    entity.title = data.title;
    entity.summary = data.summary;
    entity.content = data.content;
    entity.active = data.active;
    entity.startAt = data.startAt;
    entity.expireAt = data.expireAt;
    entity.cover = data.cover;
    return entity;
  }
}
