import { PassportStrategy } from '@nestjs/passport';
import { Strategy, Profile } from 'passport-google-oauth20';
import { Injectable } from '@nestjs/common';
import { EnviromentsService } from 'src/modules/enviroments/enviroments.service';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(private readonly enviromentsService: EnviromentsService) {
    const credentials = enviromentsService.getGoogleCredentials();
    console.log(
      'Google Credentials:',
      enviromentsService.getApiEnv().apiBaseUrl,
    );
    super({
      clientID: credentials.clientId,
      clientSecret: credentials.clientSecret,
      callbackURL: `${enviromentsService.getApiEnv().apiBaseUrl}/auth/google/callback`,
      scope: ['email', 'profile'],
    });
  }

  async validate(accessToken: string, refreshToken: string, profile: Profile) {
    console.log(this.enviromentsService.getGoogleCredentials().clientId);
    console.log(this.enviromentsService.getGoogleCredentials().clientSecret);
    console.log('profile: ', profile);

    const { name, emails, photos } = profile;

    return {
      email: emails?.[0]?.value,
      firstName: name?.givenName,
      lastName: name?.familyName,
      picture: photos?.[0]?.value,
    };
  }
}
