import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { AuthService } from './auth.service';
import { SignUpDto, SignInDto } from '@app/shared';

@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // convention: domain.operation
  @MessagePattern('auth.signUp')
  async signUp(@Payload() signUpDto: SignUpDto) {
    console.log('auth.signUp message recieved', signUpDto.email);
    const result = await this.authService.signUp(signUpDto);
    console.log('signup completed');
    return result;
  }

  @MessagePattern('auth.signIn')
  async signIn(
    @Payload()
    data: {
      signInDto: SignInDto;
      ipAddress?: string;
      userAgent?: string;
    },
  ) {
    console.log('auth.signIn message recieved', data.signInDto.email);
    const result = await this.authService.signIn(
      data.signInDto,
      data.ipAddress,
      data.userAgent,
    );
    console.log('signin completed succesfully');
    return result;
  }

  @MessagePattern('auth.getProfile')
  async getProfile(@Payload() userId: string) {
    console.log('auth.getProfile message recieved', userId);
    return this.authService.getProfile(userId);
  }

  @MessagePattern('auth.validateUser')
  async validateUser(@Payload() userId: string) {
    return this.authService.validateUser(userId);
  }
}
