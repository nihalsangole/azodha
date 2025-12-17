import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, BcryptService, AuditLogService } from '@app/common';
import { SignUpDto, SignInDto, AUDIT_ACTIONS } from '@app/shared';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly jwtService: JwtService,
    private readonly bcryptService: BcryptService,
    private readonly configService: ConfigService,
    private readonly auditLogService: AuditLogService,
  ) {}

  async signUp(signUpDto: SignUpDto): Promise<{ message: string }> {
    console.log('signup called', signUpDto);
    const { email, password, role, firstName, lastName } = signUpDto;

    // check if user already exists
    console.log('checking if user exists', email);
    const existingUser = await this.userRepository.findOne({
      where: { email },
    });

    if (existingUser) {
      console.log('user already exists', email);
      throw new ConflictException('User with this email already exists');
    }

    // hash the password
    console.log('hashing password');
    const hashedPassword = await this.bcryptService.hash(password);

    const user = this.userRepository.create({
      email,
      password: hashedPassword,
      role,
      firstName,
      lastName,
      isActive: true,
    });

    await this.userRepository.save(user);
    console.log('user saved to db', user.id);

    // audit log
    await this.auditLogService.log({
      action: AUDIT_ACTIONS.USER_REGISTER,
      userId: user.id,
      userEmail: user.email,
      userRole: user.role,
      metadata: { role },
    });
    console.log('audit log created');

    this.logger.log(`User registered: ${email} (${role})`);

    return {
      message: 'User registered successfully. Please sign in.',
    };
  }

  async signIn(
    signInDto: SignInDto,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<{ accessToken: string; user: any }> {
    console.log('signin attempt for', signInDto.email);
    const { email, password } = signInDto;

    // find user in db
    console.log('looking up user', email);
    const user = await this.userRepository.findOne({
      where: { email },
    });

    if (!user) {
      console.log('user not found', email);
      throw new UnauthorizedException('Invalid credentials');
    }
    console.log('user found', user.id);

    // check if account is locked
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      console.log('account is locked', email);
      throw new UnauthorizedException(
        'Account is temporarily locked due to too many failed login attempts',
      );
    }

    // verify password
    console.log('verifying password');
    const isPasswordValid = await this.bcryptService.compare(
      password,
      user.password,
    );

    if (!isPasswordValid) {
      console.log('password invalid');
      // increment failed attempts
      user.failedLoginAttempts += 1;

      // lock account after 5 failed attempts
      if (user.failedLoginAttempts >= 5) {
        user.lockedUntil = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
        console.log('account locked', email);
        this.logger.warn(`Account locked due to failed attempts: ${email}`);
      }

      await this.userRepository.save(user);

      throw new UnauthorizedException('Invalid credentials');
    }
    console.log('password valid');

    // reset failed attempts
    if (user.failedLoginAttempts > 0) {
      console.log('resetting failed attempts');
      user.failedLoginAttempts = 0;
      user.lockedUntil = null;
    }

    // update last login
    user.lastLoginAt = new Date();
    await this.userRepository.save(user);
    console.log('last login updated');

    // generate JWT
    console.log('generating JWT token');
    const tokenId = uuidv4();
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      tokenId,
    };
    console.log('jwt payload', payload);

    const accessToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.get<string>('jwt.secret'),
      expiresIn: this.configService.get<string>('jwt.expiresIn'),
    });
    console.log('jwt token generated');

    // audit log
    await this.auditLogService.log({
      action: AUDIT_ACTIONS.USER_LOGIN,
      userId: user.id,
      userEmail: user.email,
      userRole: user.role,
      ipAddress,
      userAgent,
    });
    console.log('audit log created for login');

    this.logger.log(`User signed in: ${email}`);

    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
      },
    };
  }

  async validateUser(userId: string): Promise<User> {
    console.log('validating user', userId);
    const user = await this.userRepository.findOne({
      where: { id: userId, isActive: true },
    });

    if (!user) {
      console.log('user not found or inactive', userId);
      throw new UnauthorizedException('User not found or inactive');
    }
    console.log('user validated');

    return user;
  }

  async getProfile(userId: string): Promise<any> {
    console.log('getting profile for user', userId);
    const user = await this.validateUser(userId);
    console.log('profile data', user.email);

    return {
      id: user.id,
      email: user.email,
      role: user.role,
      firstName: user.firstName,
      lastName: user.lastName,
      isActive: user.isActive,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
    };
  }
}

