import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MailerModule } from '@nestjs-modules/mailer';
import { MailService } from './mail.service';
import { MailgenService } from './mailgen.service';

@Module({
  imports: [
    MailerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        transport: {
          host: configService.get<string>('SMTP_HOST', 'localhost'),
          port: configService.get<number>('SMTP_PORT', 1025),
          secure: configService.get<boolean>('SMTP_SECURE', false),
          auth: configService.get<boolean>('SMTP_AUTH_ENABLED', false)
            ? {
                user: configService.get<string>('SMTP_USER'),
                pass: configService.get<string>('SMTP_PASS'),
              }
            : undefined,
        },
        defaults: {
          from: configService.get<string>(
            'SMTP_FROM',
            '"Auth Core" <noreply@auth-core.local>',
          ),
        },
      }),
    }),
  ],
  providers: [MailService, MailgenService],
  controllers: [],
  exports: [MailService, MailgenService],
})
export class MailModule {}
