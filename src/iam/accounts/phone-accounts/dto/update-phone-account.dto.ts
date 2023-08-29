import { PartialType } from '@nestjs/swagger';
import { CreatePhoneAccountDto } from './create-phone-account.dto';

export class UpdatePhoneAccountDto extends PartialType(CreatePhoneAccountDto) {}
