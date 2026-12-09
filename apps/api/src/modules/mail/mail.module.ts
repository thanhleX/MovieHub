import { Module } from '@nestjs/common';
import { MAIL_PROVIDER } from '../../providers/mail/mail.provider.interface';
import { SmtpMailProvider } from '../../providers/mail/smtp-mail.provider';
import { MailService } from './mail.service';

@Module({
  providers: [
    {
      provide: MAIL_PROVIDER,
      useClass: SmtpMailProvider,
    },
    MailService,
  ],
  exports: [MailService],
})
export class MailModule {}
