import { ApiProperty, ApiTags } from '@nestjs/swagger';
import {
  Column,
  CreateDateColumn,
  Entity,
  OneToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../../../users/entities/user.entity';

@Entity()
@ApiTags('Accounts')
@Unique(['countryCode', 'phone'])
export class PhoneAccount {
  @PrimaryGeneratedColumn('uuid')
  @ApiProperty({ type: String, format: 'uuid' })
  id: string;

  @Column()
  @ApiProperty({ type: String, example: '+964' })
  countryCode: string;

  @Column()
  @ApiProperty({ type: String, example: '770123456' })
  phone: string;

  @Column()
  @ApiProperty({ type: Date, nullable: true })
  phoneVerified?: Date;

  @OneToOne(() => User, (user) => user.phoneAccount)
  user: User;

  @CreateDateColumn()
  @ApiProperty({ type: Date })
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty({ type: Date })
  updatedAt: Date;
}
