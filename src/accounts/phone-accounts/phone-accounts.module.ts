import { Module } from '@nestjs/common';
import { PhoneAccountsService } from './phone-accounts.service';
import { PhoneAccountsController } from './phone-accounts.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PhoneAccount } from './entities/phone-account.entity';

@Module({
  imports: [TypeOrmModule.forFeature([PhoneAccount])],
  providers: [PhoneAccountsService],
  controllers: [PhoneAccountsController],
})
export class PhoneAccountsModule {}
