import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AppConfigService } from '../../config/app-config.service';
import { GoogleOAuthProvider } from '../../providers/oauth/google-oauth.provider';
import { OAUTH_PROVIDER } from '../../providers/oauth/oauth.provider.interface';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

@Module({
  imports: [
    UsersModule,
    JwtModule.registerAsync({
      inject: [AppConfigService],
      useFactory: (appConfig: AppConfigService) => ({
        secret: appConfig.jwt.accessSecret,
        signOptions: {
          expiresIn: appConfig.jwt.accessExpiresIn as unknown as number,
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    {
      provide: OAUTH_PROVIDER,
      useClass: GoogleOAuthProvider,
    },
  ],
  exports: [JwtModule, AuthService],
})
export class AuthModule {}
