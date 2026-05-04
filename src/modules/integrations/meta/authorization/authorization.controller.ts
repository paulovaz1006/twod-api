import {
  Controller,
  Delete,
  Get,
  Headers,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';

import { Response } from 'express';
import { TokenService } from '../../../auth/jwt/token.service';
import { JwtAuthGuard } from '../../../auth/jwt/jwt-auth.guards';
import { AuthorizationService } from './authorization.service';
import { EnviromentsService } from 'src/modules/enviroments/enviroments.service';
import { AuthService } from 'src/modules/auth/auth/auth.service';

@Controller('meta')
// @UseGuards(JwtAuthGuard)
export class AuthorizationController {
  constructor(
    private readonly authorizationService: AuthorizationService,
    private readonly tokenService: TokenService,
    private readonly enviromentService: EnviromentsService,
    private readonly authService: AuthService,
  ) {}

  @Get('autorizathion')
  login(@Headers('authorization') token: string) {
    const url = this.authorizationService.getLoginUrl(token);
    return { url };
  }

  @Get('callback')
  async callback(
    @Query('code') code: string,
    @Query('state') state: string,
    @Res() res: Response,
  ) {
    if (!code) return res.send('Erro: código de autorização não encontrado.');
    if (!state) return res.send('Erro: estado não encontrado.');

    try {
      const { user } = await this.authService.decodeToken(state);
      const userId = user.id;
      const shortToken =
        await this.authorizationService.exchangeCodeForToken(code);
      const longToken =
        await this.authorizationService.exchangeForLongLivedToken(shortToken);

      if (userId && longToken && shortToken) {
        const payload = {
          user: { id: userId },
          shortToken,
          longToken,
        };
        await this.authorizationService.saveMetaToken(payload);
      }

      return res.redirect(
        this.enviromentService.getDashboard().dashboardRedirectURI || '',
      );
    } catch (err) {
      return res.json({
        message: err,
      });
    }
  }

  @Get('account-active')
  async haveAccountActive(@Headers('authorization') token: string) {
    const { user } = await this.authService.decodeToken(token);
    return this.authorizationService.haveAccountActive(user.id);
  }

  @Delete('account-disconnect')
  async inactiveAccount(@Headers('authorization') token: string) {
    const { user } = await this.authService.decodeToken(token);
    return this.authorizationService.revokeMetaToken(user.id);
  }

  @Get('validate-token')
  async validateFacebookToken(@Headers('authorization') token: string) {
    const { user } = await this.authService.decodeToken(token);
    return this.authorizationService.validateFacebookToken(user.id);
  }
}
