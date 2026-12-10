import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { EventNames } from '../../events/event-names';
import {
  ContentModeratedEvent,
  PasswordResetRequestedEvent,
  UserRegisteredEvent,
} from '../../events/event-payloads';
import { MailService } from './mail.service';

@Injectable()
export class MailEventListener {
  private readonly logger = new Logger(MailEventListener.name);

  constructor(private readonly mailService: MailService) {}

  @OnEvent(EventNames.USER_REGISTERED)
  @OnEvent(EventNames.EMAIL_VERIFICATION_RESENT)
  async handleVerificationEmail(payload: UserRegisteredEvent) {
    try {
      await this.mailService.sendVerificationEmail(
        payload.email,
        payload.displayName,
        payload.verificationUrl,
      );
    } catch (error) {
      this.logger.error(`Failed sending verification email to ${payload.email}`, error);
    }
  }

  @OnEvent(EventNames.PASSWORD_RESET_REQUESTED)
  async handlePasswordResetEmail(payload: PasswordResetRequestedEvent) {
    try {
      await this.mailService.sendResetPasswordEmail(
        payload.email,
        payload.displayName,
        payload.resetUrl,
      );
    } catch (error) {
      this.logger.error(`Failed sending reset email to ${payload.email}`, error);
    }
  }

  @OnEvent(EventNames.CONTENT_MODERATED)
  async handleModerationNotice(payload: ContentModeratedEvent) {
    try {
      await this.mailService.sendModerationNoticeEmail(
        payload.targetUserEmail,
        payload.targetUserName,
        payload.action,
        payload.reason,
      );
    } catch (error) {
      this.logger.error(`Failed sending moderation notice to ${payload.targetUserEmail}`, error);
    }
  }
}
