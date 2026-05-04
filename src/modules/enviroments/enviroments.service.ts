import { ConfigService } from '@nestjs/config';
import { Injectable } from '@nestjs/common';

@Injectable()
export class EnviromentsService {
  constructor(private configService: ConfigService) {}

  getGoogleCredentials() {
    const idNetwork = this.configService.get<string>('GOOGLE_ID_NETWORK');
    const clientId = this.configService.get<string>('GOOGLE_CLIENT_ID');
    const clientSecret = this.configService.get<string>('GOOGLE_CLIENT_SECRET');
    const redirectURI = this.configService.get<string>('GOOGLE_REDIRECT_URI');
    const scope = this.configService.get<string>('SCOPE');

    return {
      idNetwork,
      clientId,
      clientSecret,
      redirectURI,
      scope,
    };
  }

  getDBCredentials() {
    const type = this.configService.get<string>('DB_TYPE');
    const host = this.configService.get<string>('DB_HOST');
    const port = this.configService.get<number>('DB_PORT');
    const username = this.configService.get<string>('DB_USERNAME');
    const password = this.configService.get<string>('DB_PASSWORD');
    const database = this.configService.get<string>('DB_NAME');

    return {
      type,
      host,
      port,
      username,
      password,
      database,
    };
  }

  getMetaCredentials() {
    const accessToken = this.configService.get<string>('META_ACCESS_TOKEN');
    const accountId = this.configService.get<string>('META_ACCOUNT_ID');
    const baseUrl = this.configService.get<string>('META_BASE_URL');
    const siglaAccount = this.configService.get<string>('META_SIGLA_ACCOUNT');
    const pageId = this.configService.get<string>('META_PAGE_ID');
    const appId = this.configService.get<string>('META_APP_ID');
    const appSecret = this.configService.get<string>('META_APP_SECRET');
    const redirectUri = this.configService.get<string>('META_REDIRECT_URI');
    const metaGraphUrl = this.configService.get<string>('META_GRAPH_URL');

    return {
      accessToken,
      accountId,
      accountActId: `${siglaAccount}${accountId}`, // opcional, para facilitar
      pageId,
      appId,
      appSecret,
      redirectUri,
      siglaAccount,
      metaBaseUrl: baseUrl,
      metaGraphUrl,
    };
  }

  getMailCredentials() {
    const smtpHost = this.configService.get<string>('SMTP_HOST');
    const smtpPort = this.configService.get<string>('SMTP_PORT');
    const smtpUser = this.configService.get<string>('SMTP_USER');
    const smtpPass = this.configService.get<string>('SMTP_PASS');

    return {
      smtpHost,
      smtpPort,
      smtpUser,
      smtpPass,
    };
  }

  getActiveViewCredentials() {
    const activeViewUrl = this.configService.get<string>('ACTIVE_VIEW_URL');
    const activeViewApiKey = this.configService.get<string>(
      'ACTIVE_VIEW_API_KEY',
    );
    const activeViewNetworkCode = this.configService.get<string>(
      'ACTIVE_VIEW_NETWORK_CODE',
    );

    return {
      activeViewUrl,
      activeViewApiKey,
      activeViewNetworkCode,
    };
  }

  getFinanceCredentials() {
    const baseUrl = this.configService.get<string>('FINANCE_BASE_URL');

    return {
      baseUrl,
    };
  }

  getDashboard() {
    const dashboardRedirectURI = this.configService.get<string>(
      'DASHBOARD_REDIRECT_URI',
    );

    return {
      dashboardRedirectURI,
    };
  }

  getApiEnv() {
    const nodeEnv = this.configService.get<string>('NODE_ENV');
    const apiBaseUrl = this.configService.get<string>('API_BASE_URL');
    const frontBaseUrl = this.configService.get<string>('FRONT_BASE_URL');

    return {
      nodeEnv,
      apiBaseUrl,
      frontBaseUrl,
    };
  }
  isDevelopment() {
    const nodeEnv = this.configService.get<string>('NODE_ENV');
    return nodeEnv === 'development';
  }

  isProduction() {
    const nodeEnv = this.configService.get<string>('NODE_ENV');
    return nodeEnv === 'production';
  }

  getCorsOrigins() {
    const corsOrigins = this.configService.get<string>('CORS_ORIGINS');
    if (corsOrigins) {
      return corsOrigins.split(',').map((origin) => origin.trim());
    }

    // URLs padrão caso não esteja configurado
    return [
      'https://twod-painel.onrender.com',
      'https://two-api-37d3.onrender.com',
      'https://dashboard.twod.io',
      'http://localhost:3000',
      'http://localhost:3001',
      'http://localhost:8080',
    ];
  }
}
