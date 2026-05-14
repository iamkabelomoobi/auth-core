import { MailerService } from '@nestjs-modules/mailer';
import { Injectable, Logger } from '@nestjs/common';
import { MailgenService, EmailTemplate } from './mailgen.service';

export interface SendEmailParams {
  to: string | string[];
  subject: string;
  template: EmailTemplate;
  replyTo?: string;
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(
    private readonly mailerService: MailerService,
    private readonly mailgenService: MailgenService,
  ) {}

  /**
   * Send email with Mailgen-generated template
   */
  async sendEmail(params: SendEmailParams): Promise<void> {
    try {
      const recipients = Array.isArray(params.to) ? params.to : [params.to];

      if (!recipients || recipients.length === 0) {
        throw new Error('No recipients provided for email');
      }

      const html = this.mailgenService.generateHtml(params.template);
      const text = this.mailgenService.generateText(params.template);

      const sendMailParams = {
        to: recipients,
        subject: params.subject,
        html,
        text,
        replyTo: params.replyTo,
      };

      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      const response = await this.mailerService.sendMail(sendMailParams);
      this.logger.log(
        `Email '${params.subject}' sent successfully to ${recipients.join(', ')}`,
        response,
      );
    } catch (error) {
      this.logger.error(
        `Error sending email '${params.subject}' to ${Array.isArray(params.to) ? params.to.join(', ') : params.to}`,
        error,
      );
      throw error;
    }
  }

  /**
   * Send welcome email
   */
  async sendWelcomeEmail(
    recipientEmail: string,
    userName: string,
  ): Promise<void> {
    const template = this.mailgenService.welcomeTemplate(
      recipientEmail,
      userName,
    );
    await this.sendEmail({
      to: recipientEmail,
      subject: template.subject,
      template,
    });
  }

  /**
   * Send password reset email
   */
  async sendPasswordResetEmail(
    recipientEmail: string,
    userName: string,
    resetLink: string,
  ): Promise<void> {
    const template = this.mailgenService.passwordResetTemplate(
      userName,
      resetLink,
    );
    await this.sendEmail({
      to: recipientEmail,
      subject: template.subject,
      template,
    });
  }

  /**
   * Send email verification email
   */
  async sendVerificationEmail(
    recipientEmail: string,
    userName: string,
    verificationLink: string,
  ): Promise<void> {
    const template = this.mailgenService.verificationTemplate(
      userName,
      verificationLink,
    );
    await this.sendEmail({
      to: recipientEmail,
      subject: template.subject,
      template,
    });
  }

  /**
   * Send confirmation email
   */
  async sendConfirmationEmail(
    recipientEmail: string,
    userName: string,
    action: string,
  ): Promise<void> {
    const template = this.mailgenService.confirmationTemplate(userName, action);
    await this.sendEmail({
      to: recipientEmail,
      subject: template.subject,
      template,
    });
  }
}
