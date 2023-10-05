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
import {
  IsDate,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { User } from '../../../../users/entities/user.entity';

type Relations = keyof Pick<FacebookAccount, 'user'>;
type PartialRelations = Partial<Pick<FacebookAccount, Relations>>;

@Entity()
export class FacebookAccount {
  @PrimaryGeneratedColumn('uuid')
  @ApiProperty({ format: 'uuid' })
  id: string;

  @Column()
  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  facebookId: string;

  @Column()
  @IsEmail()
  @ApiProperty({ format: 'email' })
  email: string;

  @Column()
  @IsDate()
  @IsOptional()
  @ApiProperty()
  emailVerified?: Date;

  @Column({ nullable: true })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ nullable: true, example: 'https://path.to/image' })
  picture?: string;

  @JoinColumn()
  @OneToOne(() => User, (user) => user.facebookAccount, {
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  user?: User;

  @CreateDateColumn()
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty()
  updatedAt: Date;

  static create(
    data: Omit<FacebookAccount, ExcludedEntityFields | Relations> &
      PartialRelations,
  ) {
    const entity = new FacebookAccount();
    Object.assign(entity, data);
    return entity;
  }
}
