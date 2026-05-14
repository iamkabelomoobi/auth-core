import { Injectable, Logger } from '@nestjs/common';
import Mailgen from 'mailgen';

export interface EmailTemplate {
  name: string;
  subject: string;
  intro: string;
  body: string[];
  action?: {
    instructions: string;
    button: { color: string; text: string; link: string };
  };
  outro?: string;
}

@Injectable()
export class MailgenService {
  private readonly logger = new Logger(MailgenService.name);
  private mailgen: Mailgen;

  constructor() {
    this.mailgen = new Mailgen({
      theme: 'default',
      product: {
        name: 'Auth Core',
        link: process.env.APP_URL || 'http://localhost:3000',
        logo: process.env.APP_LOGO_URL,
      },
    });
  }

  /**
   * Generate HTML email from template
   */
  generateHtml(template: EmailTemplate): string {
    try {
      const email = {
        body: {
          intro: template.intro,
          table: template.body.length > 0 ? { data: template.body } : undefined,
          action: template.action,
          outro: template.outro,
        },
      };

      if (!email.body.table) {
        delete email.body.table;
      }

      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      const html = this.mailgen.generate(email);
      return String(html);
    } catch (error) {
      this.logger.error('Error generating email HTML', error);
      throw error;
    }
  }

  /**
   * Generate plain text email from template
   */
  generateText(template: EmailTemplate): string {
    try {
      const email = {
        body: {
          intro: template.intro,
          table: template.body.length > 0 ? { data: template.body } : undefined,
          action: template.action,
          outro: template.outro,
        },
      };

      if (!email.body.table) {
        delete email.body.table;
      }

      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      const text = this.mailgen.generatePlaintext(email);
      return String(text);
    } catch (error) {
      this.logger.error('Error generating email text', error);
      throw error;
    }
  }

  /**
   * Welcome email template
   */
  welcomeTemplate(userEmail: string, userName: string): EmailTemplate {
    return {
      name: 'welcome',
      subject: 'Welcome to Auth Core',
      intro: `Hello ${userName},`,
      body: ['Welcome to Auth Core! We are excited to have you on board.'],
      action: {
        instructions: 'Get started by verifying your email:',
        button: {
          color: '#22BC66',
          text: 'Verify Email',
          link: `${process.env.APP_URL}/verify?email=${encodeURIComponent(userEmail)}`,
        },
      },
      outro: 'If you did not create this account, please ignore this email.',
    };
  }

  /**
   * Password reset email template
   */
  passwordResetTemplate(userName: string, resetLink: string): EmailTemplate {
    return {
      name: 'password-reset',
      subject: 'Reset Your Password',
      intro: `Hi ${userName},`,
      body: ['We received a request to reset your password.'],
      action: {
        instructions: 'Click the button below to reset your password:',
        button: {
          color: '#3869D4',
          text: 'Reset Password',
          link: resetLink,
        },
      },
      outro:
        'This link expires in 1 hour. If you did not request a password reset, please ignore this email.',
    };
  }

  /**
   * Email verification template
   */
  verificationTemplate(
    userName: string,
    verificationLink: string,
  ): EmailTemplate {
    return {
      name: 'email-verification',
      subject: 'Verify Your Email Address',
      intro: `Hello ${userName},`,
      body: ['Please verify your email address to complete your registration.'],
      action: {
        instructions: 'Click the button below to verify your email:',
        button: {
          color: '#22BC66',
          text: 'Verify Email',
          link: verificationLink,
        },
      },
      outro: 'This link expires in 24 hours.',
    };
  }

  /**
   * Confirmation email template
   */
  confirmationTemplate(userName: string, action: string): EmailTemplate {
    return {
      name: 'confirmation',
      subject: `${action} Confirmed`,
      intro: `Hi ${userName},`,
      body: [`Your ${action.toLowerCase()} was successful.`],
      outro: 'Thank you for using Auth Core.',
    };
  }
}
