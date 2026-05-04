import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { EnviromentsService } from 'src/modules/enviroments/enviroments.service';
import { MetaRepository } from '../meta.repository';
import { AuthService } from 'src/modules/auth/auth/auth.service';

@Injectable()
export class AuthorizationService {
  private readonly appId;
  private readonly appSecret;
  private readonly redirectUri;
  private readonly metaBaseUrl;
  private readonly metaGraphUrl;

  constructor(
    private readonly http: HttpService,
    private readonly enviromentsService: EnviromentsService,
    private readonly metaRepository: MetaRepository,
    private readonly authService: AuthService,
  ) {
    this.appId = this.enviromentsService.getMetaCredentials().appId;
    this.appSecret = this.enviromentsService.getMetaCredentials().appSecret;
    this.redirectUri = this.enviromentsService.getMetaCredentials().redirectUri;
    this.metaBaseUrl = this.enviromentsService.getMetaCredentials().metaBaseUrl;
    this.metaGraphUrl =
      this.enviromentsService.getMetaCredentials().metaGraphUrl;
  }

  getLoginUrl(userJwt: string): string {
    const redirectUri = encodeURIComponent(this.redirectUri);
    const state = encodeURIComponent(userJwt || '');
    // const scopes = 'ads_management,ads_read,business_management,pages_read_engagement';
    const scopes = [
      'public_profile',
      'business_management',
      'ads_management',
      'ads_read',
    ].join(',');

    return `${this.metaBaseUrl}/dialog/oauth?client_id=${this.appId}&redirect_uri=${redirectUri}&state=${state}&scope=${scopes}`;
  }

  async exchangeCodeForToken(code: string) {
    try {
      const url = `${this.metaGraphUrl}/oauth/access_token`;

      const { data } = await firstValueFrom(
        this.http.get(url, {
          params: {
            client_id: this.appId,
            redirect_uri: this.redirectUri,
            client_secret: this.appSecret,
            code,
          },
        }),
      );

      return data.access_token;
    } catch (err) {}
  }

  async exchangeForLongLivedToken(shortToken: string) {
    try {
      const url = `${this.metaGraphUrl}/oauth/access_token`;

      const { data } = await firstValueFrom(
        this.http.get(url, {
          params: {
            grant_type: 'fb_exchange_token',
            client_id: this.appId,
            client_secret: this.appSecret,
            fb_exchange_token: shortToken,
          },
        }),
      );

      return data.access_token;
    } catch (err) {}
  }

  async getMetaTokenUser(userId) {
    const response = await this.metaRepository.findBy({
      user: userId,
    });
    return response[0]['longToken'];
  }

  async validateFacebookToken(userId): Promise<boolean> {
    try {
      const userRecord = await this.metaRepository.findOne({
        where: { user: { id: userId } },
      });

      if (!userRecord || !userRecord.longToken) {
        return false;
      }

      const { longToken } = userRecord;

      // Chamada para validar
      await firstValueFrom(
        this.http.get(`https://graph.facebook.com/me`, {
          params: { access_token: longToken },
        }),
      );

      // Se passou sem erro → token válido
      return true;
    } catch (error) {
      return false;
    }
  }

  async haveAccountActive(userId) {
    const response = await this.metaRepository.findBy({
      user: { id: userId },
    });
    if (response.length === 0) {
      return {
        status: 'not_found',
        message: 'Nenhum token Meta encontrado para o usuário.',
        valid: false,
      };
    }

    const isValid = await this.validateFacebookToken(userId);

    if (!isValid) {
      return {
        status: 'unauthorized',
        message: 'Token Meta expirado ou inválido.',
        valid: false,
      };
    }

    return {
      status: 'ok',
      message: 'Token Meta válido.',
      valid: true,
    };
  }

  async saveMetaToken(payload) {
    try {
      const userId = Number(payload.user?.id || payload.user);

      const existing = await this.metaRepository.findOne({
        where: { user: { id: userId } },
      });

      if (existing) {
        // Atualiza o registro existente
        await this.metaRepository.update(
          { user: { id: userId } },
          {
            longToken: payload.longToken,
            shortToken: payload.shortToken,
          },
        );
      } else {
        // Cria novo registro
        await this.metaRepository.save({
          user: { id: userId },
          shortToken: payload.shortToken,
          longToken: payload.longToken,
        });
      }

      return { status: 'ok' };
    } catch (error) {
      console.error('Erro ao salvar token Meta:', error);
      return { status: 'error', message: 'Falha ao salvar token Meta.' };
    }
  }

  async inactiveAccount(userId) {
    await this.metaRepository.delete({ user: userId });
  }

  async refreshLongLivedToken(oldLongToken: string): Promise<string | null> {
    try {
      const url = `${this.metaGraphUrl}/oauth/access_token`;

      const { data } = await firstValueFrom(
        this.http.get(url, {
          params: {
            grant_type: 'fb_exchange_token',
            client_id: this.appId,
            client_secret: this.appSecret,
            fb_exchange_token: oldLongToken,
          },
        }),
      );

      const newToken = data.access_token;

      return newToken;
    } catch (err) {
      console.error('Erro ao renovar token Meta:', err?.response?.data || err);
      return null;
    }
  }

  async revokeMetaToken(userId: string | number) {
    try {
      const userRecord = await this.metaRepository.findBy({
        user: { id: Number(userId) },
      });

      if (!userRecord.length) {
        return {
          status: 'not_found',
          message: 'Usuário sem token Meta salvo.',
        };
      }

      const longToken = userRecord[0]['longToken'];
      const url = `${this.metaGraphUrl}/me/permissions`;

      await firstValueFrom(
        this.http.delete(url, {
          params: { access_token: longToken },
        }),
      );
      await this.metaRepository.delete({ user: { id: Number(userId) } });
      return {
        status: 'ok',
        message: 'Conta Meta desconectada e token revogado com sucesso.',
      };
    } catch (error) {
      console.error(
        'Erro ao revogar token Meta:',
        error?.response?.data || error,
      );
      return {
        status: 'error',
        message: 'Falha ao revogar token Meta.',
      };
    }
  }
}
