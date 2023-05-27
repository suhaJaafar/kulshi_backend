import {
  BeforeInsert,
  BeforeUpdate,
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Gender, UserRole } from '../enums';
import { ApiProperty } from '@nestjs/swagger';
import { Image } from '../../images/entities/image.entity';
import { GoogleAccount } from '../../accounts/google-accounts/entities/google-account.entity';
import { PhoneAccount } from '../../accounts/phone-accounts/entities/phone-account.entity';

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  @ApiProperty({ format: 'uuid' })
  id: string;

  @Column()
  @ApiProperty({ example: 'John' })
  givenName: string;

  @Column({ nullable: true })
  @ApiProperty({ example: 'Doe', nullable: true })
  familyName?: string;

  @Column()
  @ApiProperty({ example: 'John Doe' })
  displayName: string;

  @Column({ nullable: true, type: 'enum', enum: Gender })
  @ApiProperty({ enum: Gender, nullable: true })
  gender?: Gender;

  @Column({ nullable: true })
  @ApiProperty({ format: 'email', nullable: true })
  email?: string;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.USER })
  @ApiProperty({ enum: UserRole, default: UserRole.USER })
  role: UserRole;

  @JoinColumn()
  @OneToOne(() => GoogleAccount, (account) => account.user, {
    onDelete: 'CASCADE',
    cascade: true,
  })
  googleAccount?: GoogleAccount;

  @JoinColumn()
  @OneToOne(() => PhoneAccount, (phoneAccount) => phoneAccount.user, {
    onDelete: 'CASCADE',
    cascade: true,
  })
  phoneAccount?: Image;

  @OneToMany(() => Image, (image) => image.user, {
    onDelete: 'CASCADE',
    cascade: true,
  })
  @ApiProperty({ type: () => [Image] })
  images: Image[];

  @CreateDateColumn()
  @ApiProperty({ type: Date })
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty({ type: Date })
  updatedAt: Date;

  @BeforeInsert()
  @BeforeUpdate()
  updateDisplayName() {
    this.displayName = this.familyName
      ? `${this.givenName} ${this.familyName}`
      : this.givenName;
  }
}
