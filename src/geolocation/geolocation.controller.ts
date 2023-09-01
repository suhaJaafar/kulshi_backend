import { Body, Controller, Post } from '@nestjs/common';
import { GeolocationService } from './geolocation.service';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOkResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AuthType } from 'src/iam/enums';
import { Auth } from 'src/iam/decorators/auth.decorator';
import { UserRole } from 'src/users/enums';
import { Roles } from 'src/iam/authorization/decorators/roles/roles.decorator';
import { CreateGeolocationDto } from './dto/create-geolocation.dto';
import { KulGeolocation } from './entities/kul-geolocation.entity';

@Controller('geolocation')
@ApiTags('Geolocation')
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.ADMIN)
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Unauthorized' })
export class GeolocationController {
  constructor(private readonly geolocationService: GeolocationService) {}

  @Post()
  @ApiBody({ type: CreateGeolocationDto })
  @ApiOkResponse({ type: KulGeolocation })
  create(@Body() createGeolocationDto: CreateGeolocationDto) {
    return this.geolocationService.create(createGeolocationDto);
  }
}
