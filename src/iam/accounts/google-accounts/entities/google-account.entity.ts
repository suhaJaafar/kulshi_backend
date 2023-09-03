import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty, ApiTags } from '@nestjs/swagger';
import { User } from '../../../../users/entities/user.entity';

@Entity()
@ApiTags('Google Accounts')
@Unique(['googleId', 'email'])
export class GoogleAccount {
  @PrimaryGeneratedColumn('uuid')
  @ApiProperty({ type: String, format: 'uuid' })
  id: string;

  @Column({ unique: true })
  @ApiProperty({ type: String, nullable: true })
  googleId: string;

  @Column({ unique: true })
  @ApiProperty({ type: String, nullable: true, format: 'email' })
  email: string;

  @Column({ nullable: true })
  @ApiProperty({ type: Date, nullable: true })
  emailVerified?: Date;

  @Column({ nullable: true })
  @ApiProperty({
    type: String,
    nullable: true,
    example: 'https://path.to/image',
  })
  picture?: string;

  @JoinColumn()
  @OneToOne(() => User, (user) => user.googleAccount, {
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  @ApiProperty({
    name: 'userId',
    type: 'string',
    format: 'uuid',
    nullable: true,
  })
  user?: User;

  @CreateDateColumn()
  @ApiProperty({ type: Date })
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty({ type: Date })
  updatedAt: Date;

  static create(data: Omit<GoogleAccount, ExcludedEntityFields>) {
    const entity = new GoogleAccount();
    Object.assign(entity, data);
    return entity;
  }
}
