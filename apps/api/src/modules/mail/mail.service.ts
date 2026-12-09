import { Inject, Injectable } from '@nestjs/common';
import { render } from '@react-email/render';
import { MAIL_PROVIDER, MailProvider } from '../../providers/mail/mail.provider.interface';
import { ModerationNoticeTemplate } from '../../providers/mail/templates/moderation-notice.template';
import { ResetPasswordTemplate } from '../../providers/mail/templates/reset-password.template';
import { VerifyEmailTemplate } from '../../providers/mail/templates/verify-email.template';

@Injectable()
export class MailService {
  constructor(@Inject(MAIL_PROVIDER) private readonly mailProvider: MailProvider) {}

  async sendVerificationEmail(to: string, displayName: string, verificationUrl: string) {
    const html = await render(VerifyEmailTemplate({ displayName, verificationUrl }));
    await this.mailProvider.sendMail({
      to,
      subject: '[MovieHub] Xác thực địa chỉ email',
      html,
    });
  }

  async sendResetPasswordEmail(to: string, displayName: string, resetUrl: string) {
    const html = await render(ResetPasswordTemplate({ displayName, resetUrl }));
    await this.mailProvider.sendMail({
      to,
      subject: '[MovieHub] Đặt lại mật khẩu',
      html,
    });
  }

  async sendModerationNoticeEmail(
    to: string,
    displayName: string,
    actionLabel: string,
    reason?: string,
  ) {
    const html = await render(ModerationNoticeTemplate({ displayName, actionLabel, reason }));
    await this.mailProvider.sendMail({
      to,
      subject: '[MovieHub] Thông báo kiểm duyệt',
      html,
    });
  }
}
