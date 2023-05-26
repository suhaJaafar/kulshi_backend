import { ApiProperty, ApiTags } from '@nestjs/swagger';
import {
  Column,
  CreateDateColumn,
  Entity,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../../../users/entities/user.entity';

@Entity()
@ApiTags('Accounts')
export class PhoneAccount {
  @PrimaryGeneratedColumn('uuid')
  @ApiProperty({ type: String, format: 'uuid' })
  id: string;

  @Column()
  @ApiProperty({ type: String, nullable: true, example: '+964770123456' })
  phone: string;

  @Column()
  @ApiProperty({ type: Date, nullable: true })
  phoneVerified?: Date;

  @OneToOne(() => User, (user) => user.phoneAccount)
  @ApiProperty({ name: 'userId', type: 'string', format: 'uuid' })
  user: User;

  @CreateDateColumn()
  @ApiProperty({ type: Date })
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty({ type: Date })
  updatedAt: Date;
}
