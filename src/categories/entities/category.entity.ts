import {
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    OneToMany,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
  } from 'typeorm';
  import { ApiProperty } from '@nestjs/swagger';
  import { Image } from '../../images/entities/image.entity';

  @Entity()
  export class Category {
    @PrimaryGeneratedColumn()
    @ApiProperty({ type: Number })
    id: number;

    @Column()
    @ApiProperty()
    name: string;

    @Column()
    @ApiProperty()
    description: string;

    @Column({ type: 'simple-array', nullable: true })
    @ApiProperty({ type: () => [String], nullable: true })
    keywords: string[];

    @JoinColumn()
    @OneToMany(() => Image, (image) => image.category, { cascade: true })
    @ApiProperty({ type: () => Image })
    images: Image[];

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
  }
