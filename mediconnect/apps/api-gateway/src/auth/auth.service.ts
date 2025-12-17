import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { SignUpDto, SignInDto } from '@app/shared';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class AuthService {
  constructor(
    @Inject('AUTH_SERVICE') private readonly authClient: ClientProxy,
  ) {}

  async signUp(signUpDto: SignUpDto) {
    console.log('signup request recieved', signUpDto);
    const result = await firstValueFrom(this.authClient.send('auth.signUp', signUpDto));
    console.log('signup result', result);
    return result;
  }

  async signIn(signInDto: SignInDto, ipAddress?: string, userAgent?: string) {
    console.log('signin attempt', signInDto.email);
    const data = { signInDto, ipAddress, userAgent };
    console.log('sending to auth service', data);
    const result = await firstValueFrom(
      this.authClient.send('auth.signIn', data),
    );
    console.log('signin succesful', result);
    return result;
  }

  async getProfile(userId: string) {
    console.log('getting profile for user', userId);
    return firstValueFrom(this.authClient.send('auth.getProfile', userId));
  }

  async validateUser(userId: string) {
    return firstValueFrom(this.authClient.send('auth.validateUser', userId));
  }
}
