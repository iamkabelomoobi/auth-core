import {
  Injectable,
  Logger,
  BadRequestException,
  ConflictException,
  InternalServerErrorException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { CreateUserDto } from '../dto/user';

import { UsersService } from '../users/users.service';
import { MailService } from '../mail/mail.service';
import {
  ForgotPasswordDto,
  LoginDto,
  ResendVerificationEmailDto,
  ResetPasswordDto,
  VerifyEmailDto,
} from '../dto/auth';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly mailService: MailService,
  ) {}

  async register(input: CreateUserDto) {
    const userExists = await this.usersService.findOneOrNull({
      email: input.email,
    });
    if (userExists) {
      throw new ConflictException('User with this email already exists');
    }

    const hashedPassword = await bcrypt.hash(input.password, 10);

    input.password = hashedPassword;
    const newUser = await this.usersService.create(input);

    const payload = {
      sub: newUser.id,
      email: newUser.email,
      role: newUser.role,
    };
    const token = await this.jwtService.signAsync(payload, {
      expiresIn: '15m',
    });

    const verificationLink = `${process.env.APP_URL}/auth/verify-email?token=${encodeURIComponent(token)}`;

    await this.mailService.sendVerificationEmail(
      newUser.email,
      newUser.name,
      verificationLink,
    );

    return {
      message: 'Account created successfully. Please verify email to continue.',
    };
  }

  async login(input: LoginDto) {
    const user = await this.usersService.findOneOrNull({ email: input.email });
    if (!user) {
      throw new BadRequestException('Invalid email or password');
    }

    if (!user.emailVerified) {
      throw new BadRequestException(
        'Please verify your email before logging in',
      );
    }

    const passwordMatch = await bcrypt.compare(input.password, user.password);
    if (!passwordMatch) {
      throw new BadRequestException('Invalid email or password');
    }

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const [access_token, refresh_token] = await Promise.all([
      this.jwtService.signAsync(payload, { expiresIn: '15m' }),
      this.jwtService.signAsync(payload, { expiresIn: '7d' }),
    ]);

    return {
      access_token,
      refresh_token,
    };
  }

  async forgotPassword(input: ForgotPasswordDto) {
    const user = await this.usersService.findOneOrNull({
      email: input.email,
    });

    if (!user || !user.emailVerified) {
      throw new BadRequestException(
        'If user with this email exists, a password reset email will be sent',
      );
    }

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };
    const token = await this.jwtService.signAsync(payload, {
      expiresIn: '15m',
    });

    const resetLink = `${process.env.APP_URL}/auth/reset-password?token=${encodeURIComponent(token)}`;
    await this.mailService.sendPasswordResetEmail(
      user.email,
      user.name,
      resetLink,
    );

    return {
      message:
        'If user with this email exists, a password reset email will be sent',
    };
  }

  async resetPassword(input: ResetPasswordDto) {
    const { token, newPassword } = input;
    if (!token) {
      throw new BadRequestException('Token is required');
    }
    if (!newPassword || newPassword.trim().length === 0) {
      throw new BadRequestException('Password is required');
    }

    let payload: { sub?: string; email?: string; role?: string };
    try {
      payload = await this.jwtService.verifyAsync(token);
    } catch (error) {
      this.logger.warn('Invalid or expired password reset token', error);
      throw new BadRequestException('Invalid or expired token');
    }

    if (!payload?.sub) {
      throw new BadRequestException('Invalid token payload');
    }

    const user = await this.usersService.findOneOrNull({ id: payload.sub });
    if (!user) {
      throw new BadRequestException('Invalid or expired token');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    try {
      await this.usersService.update(user.id, { password: hashedPassword });

      try {
        await this.mailService.sendConfirmationEmail(
          user.email,
          user.name,
          'Password Reset Confirmation',
        );
      } catch (mailErr) {
        this.logger.error('Failed to send confirmation email', mailErr);
      }

      return { message: 'Password reset successfully. You can now log in.' };
    } catch (error) {
      this.logger.error('Error updating user password', error);
      throw new InternalServerErrorException(
        'Unable to reset password at this time',
      );
    }
  }

  async verifyEmail(input: VerifyEmailDto) {
    const { token } = input;
    if (!token) {
      throw new BadRequestException('Token is required');
    }

    let payload: { sub?: string; email?: string; role?: string };
    try {
      payload = await this.jwtService.verifyAsync(token);
    } catch (error) {
      this.logger.warn('Invalid or expired verification token', error);
      throw new BadRequestException('Invalid or expired token');
    }

    if (!payload?.sub) {
      throw new BadRequestException('Invalid token payload');
    }

    const user = await this.usersService.findOneOrNull({ id: payload.sub });
    if (!user) {
      throw new BadRequestException('Invalid or expired token');
    }

    if (user.emailVerified) {
      throw new ConflictException('Email is already verified');
    }

    try {
      await this.usersService.update(user.id, { emailVerified: true });

      try {
        await this.mailService.sendConfirmationEmail(
          user.email,
          user.name,
          'Email Verification',
        );
      } catch (mailErr) {
        this.logger.error('Failed to send confirmation email', mailErr);
      }

      return {
        message: 'Email verified successfully. You can now use your account.',
      };
    } catch (error) {
      this.logger.error('Error updating user emailVerified flag', error);
      throw new InternalServerErrorException(
        'Unable to verify email at this time',
      );
    }
  }

  async resendVerificationEmail(input: ResendVerificationEmailDto) {
    const user = await this.usersService.findOneOrNull({ email: input.email });
    if (!user) {
      throw new BadRequestException(
        'If user with this email exists, a verification email will be sent',
      );
    }

    if (user.emailVerified) {
      throw new BadRequestException('Email is already verified');
    }

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const token = await this.jwtService.signAsync(payload, {
      expiresIn: '15m',
    });

    const verificationLink = `${process.env.APP_URL}/auth/verify-email?token=${encodeURIComponent(token)}`;

    await this.mailService.sendVerificationEmail(
      user.email,
      user.name,
      verificationLink,
    );

    return {
      message:
        'If user with this email exists, a verification email will be sent',
    };
  }
}
