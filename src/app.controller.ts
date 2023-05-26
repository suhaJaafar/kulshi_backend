import { Controller } from '@nestjs/common';
import { Auth } from './iam/decorators/auth.decorator';
import { AuthType } from './iam/enums';

@Controller('')
@Auth(AuthType.None)
export class AppController {}
