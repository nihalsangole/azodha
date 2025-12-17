import {
  Controller,
  Post,
  Get,
  Body,
  UseInterceptors,
  Req,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { SignUpDto, SignInDto } from '@app/shared';
import {
  Public,
  ActiveUser,
  CorrelationIdInterceptor,
  ResponseTransformInterceptor,
} from '@app/common';
import { Request } from 'express';

@ApiTags('Authentication')
@Controller('auth')
@UseInterceptors(
  CorrelationIdInterceptor,
  ResponseTransformInterceptor,
)
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('sign-up')
  @ApiOperation({
    summary: 'Register a new user',
    description:
      'Creates a new user account (Patient, Doctor, or Admin)',
  })
  @ApiResponse({ status: 201, description: 'User registered successfully' })
  @ApiResponse({ status: 409, description: 'User already exists' })
  async signUp(@Body() signUpDto: SignUpDto) {
    console.log('signup endpoint called', signUpDto.email);
    const result = await this.authService.signUp(signUpDto);
    console.log('signup completed');
    return result;
  }

  @Public()
  @Post('sign-in')
  @ApiOperation({
    summary: 'Sign in',
    description: 'Authenticate and receive JWT access token',
  })
  @ApiResponse({
    status: 200,
    description: 'Successfully authenticated',
    schema: {
      properties: {
        accessToken: { type: 'string' },
        user: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            email: { type: 'string' },
            role: { type: 'string' },
            firstName: { type: 'string' },
            lastName: { type: 'string' },
          },
        },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async signIn(@Body() signInDto: SignInDto, @Req() req: Request) {
    console.log('signin endpoint called', signInDto.email);
    const ipAddress = req.ip || req.socket.remoteAddress;
    const userAgent = req.headers['user-agent'];
    console.log('ip address', ipAddress);

    const result = await this.authService.signIn(signInDto, ipAddress, userAgent);
    console.log('signin succesful');
    return result;
  }

  @Get('profile')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({ status: 200, description: 'Profile retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getProfile(@ActiveUser('id') userId: string) {
    console.log('get profile called for user', userId);
    return this.authService.getProfile(userId);
  }
}

