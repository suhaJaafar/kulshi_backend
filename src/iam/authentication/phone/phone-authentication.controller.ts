import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Headers,
  HttpCode,
  InternalServerErrorException,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import {
  ApiAcceptedResponse,
  ApiBadRequestResponse,
  ApiBody,
  ApiCreatedResponse,
  ApiHeader,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Auth } from '../../decorators/auth.decorator';
import { AuthType } from '../../enums';
import { PhoneDto } from './dto/phone.dto';
import { VerifyOtpDto } from './dto/verify-otp-dto';
import { OtpService } from '../../identity/otp.service';
import { VerificationInstance } from 'twilio/lib/rest/verify/v2/service/verification';
import { VerificationCheckInstance } from 'twilio/lib/rest/verify/v2/service/verificationCheck';
import { PhoneVerificationPurpose } from './channelEnum';
import { PhoneAuthenticationService } from './phone-authentication.service';
import { Request, Response } from 'express';
import { ConfigService } from '@nestjs/config';
import { HeaderAcceptOptions } from '../../../common/enums';
import {
  getRestrictedRoles,
  returnTokensInPreferredFormat,
} from '../../utils/tokens';
import { AuthTokensDto } from '../google/dto/auth-tokens.dto';
import { PhoneAcceptedDto } from './dto/phone-accepted.dto';
import Redis from 'ioredis';

@Auth(AuthType.None)
@Controller('authentication/phone')
@ApiTags('Authentication')
export class PhoneAuthenticationController {
  constructor(
    private readonly phoneAuthenticationService: PhoneAuthenticationService,
    private readonly otpService: OtpService,
    private readonly configService: ConfigService,
  ) {}

  private redisClient: Redis;

  async onApplicationBootstrap() {
    // TODO: Ideally, we should move this to the dedicated "RedisModul
    // instead of initiating the connection here.
    this.redisClient = new Redis({
      host: this.configService.get('REDIS_HOST'),
      password: this.configService.get('REDIS_PASSWORD'),
      port: +this.configService.get('REDIS_PORT'),
    });
  }

  @Post('signup')
  @HttpCode(202)
  @ApiOperation({
    summary: 'Create account with phone number',
    operationId: 'signupWithPhoneNumber',
  })
  @ApiBody({ type: PhoneDto })
  @ApiAcceptedResponse({ type: PhoneAcceptedDto })
  @ApiBadRequestResponse({ description: 'Invalid phone number' })
  async signupWithPhoneNumber(
    @Body() phoneDto: PhoneDto,
    // @Query('channel') channel: ChannelEnum,
    // @Session() session: Record<string, PhoneVerificationPurpose>,
  ): Promise<PhoneAcceptedDto> {
    // Check if phone is already registered
    const isPhoneExist =
      await this.phoneAuthenticationService.isPhoneNumberRegistered(phoneDto);
    if (isPhoneExist) {
      throw new ConflictException('Account already exists');
    }
    // Send OTP
    let result: VerificationInstance | undefined;
    try {
      result = await this.otpService.sendVerifyOtp(phoneDto);
    } catch (error) {
      console.error(error);
      throw new BadRequestException('Invalid request');
    }
    if (result?.status === 'pending') {
      // // Accepted, store purpose in session
      // session[result.sid] = PhoneVerificationPurpose.Register;
      // return { sid: result.sid };

      // Store purpose in Redis with a unique key
      await this.redisClient.set(
        `phone-verification-${result.sid}`,
        PhoneVerificationPurpose.Register,
      );
      return { sid: result.sid };
    } else {
      throw new BadRequestException('Invalid phone number');
    }
  }

  @Post('login')
  @HttpCode(202)
  @ApiOperation({
    summary: 'Login with phone number',
    operationId: 'loginWithPhoneNumber',
  })
  @ApiBody({ type: PhoneDto })
  @ApiAcceptedResponse({ type: PhoneAcceptedDto })
  @ApiBadRequestResponse({ description: 'Invalid phone number' })
  async loginWithPhoneNumber(
    @Body() phoneDto: PhoneDto,
    // @Session() session: Record<string, PhoneVerificationPurpose>,
  ): Promise<PhoneAcceptedDto> {
    // Check if phone is already registered
    const isPhoneExist =
      await this.phoneAuthenticationService.isPhoneNumberRegistered(phoneDto);
    if (!isPhoneExist) {
      throw new BadRequestException('Account not found');
    }

    // Send OTP
    let result: VerificationInstance | undefined;
    try {
      result = await this.otpService.sendVerifyOtp(phoneDto);
    } catch (error) {
      console.error(error);
      throw new BadRequestException('Invalid request');
    }
    if (result.status === 'pending') {
      // Accepted, store purpose in session
      // session[result.sid] = PhoneVerificationPurpose.Login;
      // return { sid: result.sid };

      // Store purpose in Redis with a unique key
      await this.redisClient.set(
        `phone-verification-${result.sid}`,
        PhoneVerificationPurpose.Login,
      );
      return { sid: result.sid };
    } else {
      throw new BadRequestException('Invalid phone number');
    }
  }

  @Post('verify')
  @ApiOperation({
    summary: 'Verify phone account with received OTP',
    operationId: 'verifyAccountWithPhoneNumber',
  })
  @ApiBody({ type: VerifyOtpDto })
  @ApiHeader({
    name: 'accept',
    enum: HeaderAcceptOptions,
    required: false,
    description: 'Use this header to receive tokens in JSON format',
  })
  @ApiCreatedResponse({ type: AuthTokensDto })
  @ApiBadRequestResponse({ description: 'Invalid OTP' })
  async verifyAccountWithPhoneNumber(
    @Body() verifyOtpDto: VerifyOtpDto,
    @Headers('accept') accept: HeaderAcceptOptions,
    @Req() request: Request,
    @Res() response: Response,
    // @Session() session: Record<string, PhoneVerificationPurpose>,
  ): Promise<Response> {
    // Verify phone number with OTP
    let result: VerificationCheckInstance | undefined;
    try {
      result = await this.otpService.verifyOtp(verifyOtpDto);
    } catch (error) {
      console.error(error);
      throw new BadRequestException('Verification expired');
    }
    if (!result.valid || result.status !== 'approved') {
      throw new BadRequestException('Invalid OTP');
    }
    // const purpose = session[result.sid];
    // if (!purpose) {
    //   throw new BadRequestException('Session expired, please try again');
    // }

    const purpose = await this.redisClient.get(
      `phone-verification-${result.sid}`,
    );
    if (!purpose) {
      throw new BadRequestException('Session expired, please try again');
    }

    const adminPanelURL = this.configService.getOrThrow('PLATFORM_ADMIN_PANEL');
    let tokens: AuthTokensDto | undefined;
    switch (purpose) {
      case PhoneVerificationPurpose.Register:
        tokens = await this.phoneAuthenticationService.signupWithPhoneNumber(
          verifyOtpDto,
          getRestrictedRoles(request, adminPanelURL),
        );
        break;
      case PhoneVerificationPurpose.Login:
        tokens = await this.phoneAuthenticationService.loginWithPhoneNumber(
          verifyOtpDto,
          getRestrictedRoles(request, adminPanelURL),
        );
        break;
    }
    if (!tokens) {
      throw new InternalServerErrorException('Something went wrong');
    }
    await this.redisClient.del(`phone-verification-${result.sid}`);
    const backendURL = this.configService.getOrThrow('PLATFORM_BACKEND');
    return returnTokensInPreferredFormat(accept, tokens, response, backendURL);
  }
}
