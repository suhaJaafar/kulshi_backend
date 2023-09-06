import {
  BadRequestException,
  Body,
  Controller,
  Headers,
  HttpCode,
  InternalServerErrorException,
  Post,
  Query,
  Req,
  Res,
  Session,
} from '@nestjs/common';
import {
  ApiAcceptedResponse,
  ApiBadRequestResponse,
  ApiBody,
  ApiCreatedResponse,
  ApiHeader,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { Auth } from '../../decorators/auth.decorator';
import { AuthType } from '../../enums';
import { PhoneDto } from './dto/phone.dto';
import { VerifyOtpDto } from './dto/verifyOtpDto';
import { OtpService } from '../../identity/otp.service';
import { VerificationInstance } from 'twilio/lib/rest/verify/v2/service/verification';
import { VerificationCheckInstance } from 'twilio/lib/rest/verify/v2/service/verificationCheck';
import { ChannelEnum, PhoneVerificationPurpose } from './channelEnum';
import { PhoneAuthenticationService } from './phone-authentication.service';
import { AuthTokens } from '../google/google-authentication.service';
import { Request, Response } from 'express';
import { ConfigService } from '@nestjs/config';
import { HeaderAcceptOptions } from '../../../common/enums';
import {
  getRestrictedRoles,
  returnTokensInPreferredFormat,
} from '../../utils/tokens';

@Auth(AuthType.None)
@Controller('authentication/phone')
@ApiTags('Authentication')
export class PhoneAuthenticationController {
  constructor(
    private readonly phoneAuthenticationService: PhoneAuthenticationService,
    private readonly otpService: OtpService,
    private readonly configService: ConfigService,
  ) {}

  @Post('signup')
  @HttpCode(202)
  @ApiOperation({ summary: 'Create account with phone number' })
  @ApiQuery({
    name: 'channel',
    type: 'enum',
    enum: ChannelEnum,
    required: false,
  })
  @ApiBody({ type: PhoneDto })
  @ApiAcceptedResponse()
  @ApiBadRequestResponse({ description: 'Invalid phone number' })
  async signupWithPhoneNumber(
    @Body() phoneDto: PhoneDto,
    @Query('channel') channel: ChannelEnum,
    @Session() session: Record<string, PhoneVerificationPurpose>,
  ) {
    // Check if phone is already registered
    const isPhoneExist =
      await this.phoneAuthenticationService.isPhoneNumberRegistered(phoneDto);
    if (isPhoneExist) {
      throw new BadRequestException('Account already exists');
    }
    // Send OTP
    let result: VerificationInstance | undefined;
    try {
      result = await this.otpService.sendVerifyOtp(phoneDto, channel);
    } catch (error) {
      console.error(error);
      throw new BadRequestException('Invalid request');
    }
    if (result?.status === 'pending') {
      // Accepted, store purpose in session
      session[result.sid] = PhoneVerificationPurpose.Register;
      return;
    } else {
      throw new BadRequestException('Invalid phone number');
    }
  }

  @Post('login')
  @HttpCode(202)
  @ApiOperation({ summary: 'Login with phone number' })
  @ApiQuery({
    name: 'channel',
    type: 'enum',
    enum: ChannelEnum,
    required: false,
  })
  @ApiBody({ type: PhoneDto })
  @ApiAcceptedResponse()
  @ApiBadRequestResponse({ description: 'Invalid phone number' })
  async loginWithPhoneNumber(
    @Body() phoneDto: PhoneDto,
    @Query('channel') channel: ChannelEnum,
    @Session() session: Record<string, PhoneVerificationPurpose>,
  ) {
    // Check if phone is already registered
    const isPhoneExist =
      await this.phoneAuthenticationService.isPhoneNumberRegistered(phoneDto);
    if (!isPhoneExist) {
      throw new BadRequestException('Account not found');
    }

    // Send OTP
    let result: VerificationInstance | undefined;
    try {
      result = await this.otpService.sendVerifyOtp(phoneDto, channel);
    } catch (error) {
      console.error(error);
      throw new BadRequestException('Invalid request');
    }
    if (result.status === 'pending') {
      // Accepted, store purpose in session
      session[result.sid] = PhoneVerificationPurpose.Login;
      return;
    } else {
      throw new BadRequestException('Invalid phone number');
    }
  }

  @Post('verify')
  @ApiOperation({ summary: 'Verify phone account with received OTP' })
  @ApiBody({ type: VerifyOtpDto })
  @ApiHeader({
    name: 'accept',
    enum: HeaderAcceptOptions,
    required: false,
    description: 'Use this header to receive tokens in JSON format',
  })
  @ApiCreatedResponse()
  @ApiBadRequestResponse({ description: 'Invalid OTP' })
  async verifyAccountWithPhoneNumber(
    @Body() verifyOtpDto: VerifyOtpDto,
    @Headers('accept') accept: HeaderAcceptOptions,
    @Req() request: Request,
    @Res() response: Response,
    @Session() session: Record<string, PhoneVerificationPurpose>,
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
    const purpose = session[result.sid];
    if (!purpose) {
      throw new BadRequestException('Session expired, please try again');
    }
    const adminPanelURL = this.configService.getOrThrow('PLATFORM_ADMIN_PANEL');
    let tokens: AuthTokens | undefined;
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
    const backendURL = this.configService.getOrThrow('PLATFORM_BACKEND');
    return returnTokensInPreferredFormat(accept, tokens, response, backendURL);
  }
}
