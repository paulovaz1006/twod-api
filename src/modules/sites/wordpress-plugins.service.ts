import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { SitesRepository } from './sites.repository';

const WP_ORG_API_BASE = 'https://api.wordpress.org/plugins/info/1.0';
const REQUEST_TIMEOUT = 15000;

type WpPlugin = {
  plugin: string;
  name: string;
  version: string;
  status: 'active' | 'inactive';
};

type WpOrgPluginInfo = {
  slug: string;
  version: string;
  name?: string;
};

type VerCheckOutdatedPlugin = {
  name: string;
  current_version: string;
  new_version: string;
};

type VerCheckResponse = {
  core?: { current_version: string; new_version: string; is_outdated: boolean };
  outdated_plugins?: VerCheckOutdatedPlugin[];
  outdated_themes?: unknown[];
};

type PluginAuditItem = {
  plugin: string;
  name: string;
  version: string;
  latestVersion: string | null;
  isLatestVersion: boolean | null;
  status: string;
};

type SitePluginsAudit = {
  id: number;
  domain: string;
  plugins: PluginAuditItem[];
  error: string | null;
};

type PluginsAuditSummary = {
  totalPlugins: number;
  pluginsAtualizados: number;
  pluginsDesatualizados: number;
};

@Injectable()
export class WordPressPluginsService {
  private readonly versionCache = new Map<string, { version: string }>();

  constructor(
    private readonly sitesRepository: SitesRepository,
    private readonly httpService: HttpService,
  ) {}

  async getPluginsAudit(
    sites?: string[],
    activeOnly = false,
  ): Promise<{ sites: SitePluginsAudit[]; summary: PluginsAuditSummary }> {
    const wpSites = await this.getWordPressSites(sites);

    const results: SitePluginsAudit[] = await Promise.all(
      wpSites.map((site) => this.auditSitePlugins(site, activeOnly)),
    );

    const summary = this.buildSummary(results);
    return { sites: results, summary };
  }

  private buildSummary(sites: SitePluginsAudit[]): PluginsAuditSummary {
    let totalPlugins = 0;
    let pluginsAtualizados = 0;
    let pluginsDesatualizados = 0;

    for (const site of sites) {
      for (const p of site.plugins) {
        totalPlugins++;
        if (p.isLatestVersion === true) pluginsAtualizados++;
        else if (p.isLatestVersion === false) pluginsDesatualizados++;
      }
    }

    return { totalPlugins, pluginsAtualizados, pluginsDesatualizados };
  }

  private async getWordPressSites(sitesFilter?: string[]) {
    const query = this.sitesRepository
      .createQueryBuilder('site')
      .where('site.site_type = :siteType', { siteType: 'wp' })
      .andWhere('site.wordpress_api_key IS NOT NULL')
      .andWhere('site.wordpress_api_key != :empty', { empty: '' })
      .andWhere('site.user_name IS NOT NULL')
      .andWhere('site.user_name != :emptyUser', { emptyUser: '' })
      .select([
        'site.id',
        'site.domain',
        'site.user_name',
        'site.wordpress_api_key',
        'site.vercheck_api_token',
      ]);

    if (sitesFilter?.length) {
      const isNumeric = sitesFilter.every((s) => /^\d+$/.test(s));
      if (isNumeric) {
        query.andWhere('site.id IN (:...ids)', {
          ids: sitesFilter.map(Number),
        });
      } else {
        query.andWhere('site.domain IN (:...domains)', {
          domains: sitesFilter.map((d) => d.trim()).filter(Boolean),
        });
      }
    }

    return query.getMany();
  }

  private async auditSitePlugins(
    site: {
      id: number;
      domain: string;
      user_name: string;
      wordpress_api_key: string;
      vercheck_api_token?: string | null;
    },
    activeOnly: boolean,
  ): Promise<SitePluginsAudit> {
    try {
      const wpPlugins = await this.fetchPluginsFromSite(
        site.domain,
        site.user_name,
        site.wordpress_api_key,
      );

      if (!wpPlugins?.length) {
        return {
          id: site.id,
          domain: site.domain,
          plugins: [],
          error: null,
        };
      }

      const filteredPlugins = activeOnly
        ? wpPlugins.filter((p) => p.status === 'active')
        : wpPlugins;

      let plugins: PluginAuditItem[] = await Promise.all(
        filteredPlugins.map((p) => this.enrichPluginWithLatestVersion(p)),
      );

      if (site.vercheck_api_token?.trim()) {
        const verCheckData = await this.fetchVerCheckStatus(
          site.domain,
          site.vercheck_api_token.trim(),
        );
        plugins = this.enrichWithVerCheck(plugins, verCheckData);
      }

      return {
        id: site.id,
        domain: site.domain,
        plugins,
        error: null,
      };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unknown error';
      return {
        id: site.id,
        domain: site.domain,
        plugins: [],
        error: message,
      };
    }
  }

  private async fetchPluginsFromSite(
    domain: string,
    user_name: string,
    wordpress_api_key: string,
  ): Promise<WpPlugin[]> {
    const cleanDomain = domain.replace(/^https?:\/\//, '').replace(/\/$/, '');
    const url = `https://${cleanDomain}/wp-json/wp/v2/plugins`;
    const user = String(user_name ?? '').trim();
    const key = String(wordpress_api_key ?? '').trim();
    const auth = Buffer.from(`${user}:${key}`).toString('base64');

    const response = await firstValueFrom(
      this.httpService.get<WpPlugin[]>(url, {
        headers: { Authorization: `Basic ${auth}` },
        timeout: REQUEST_TIMEOUT,
      }),
    );

    return Array.isArray(response.data) ? response.data : [];
  }

  private async fetchVerCheckStatus(
    domain: string,
    bearerToken: string,
  ): Promise<VerCheckResponse | null> {
    const cleanDomain = domain.replace(/^https?:\/\//, '').replace(/\/$/, '');
    const url = `https://${cleanDomain}/wp-json/vercheck-api/v1/status`;

    try {
      const response = await firstValueFrom(
        this.httpService.get<VerCheckResponse>(url, {
          headers: { Authorization: `Bearer ${bearerToken}` },
          timeout: REQUEST_TIMEOUT,
        }),
      );
      return response.data;
    } catch {
      return null;
    }
  }

  private enrichWithVerCheck(
    plugins: PluginAuditItem[],
    verCheckData: VerCheckResponse | null,
  ): PluginAuditItem[] {
    const outdated = verCheckData?.outdated_plugins ?? [];
    if (outdated.length === 0) return plugins;

    const verCheckMap = new Map<string, VerCheckOutdatedPlugin>();
    for (const p of outdated) {
      const normalizedName = p.name?.trim().toLowerCase() ?? '';
      if (normalizedName) verCheckMap.set(normalizedName, p);
    }

    return plugins.map((p) => {
      if (p.latestVersion !== null) return p;

      const normalizedName = p.name?.trim().toLowerCase() ?? '';
      const match = verCheckMap.get(normalizedName);
      if (!match) return p;

      return {
        ...p,
        latestVersion: match.new_version,
        isLatestVersion: p.version === match.new_version,
      };
    });
  }

  private extractSlug(plugin: string): string {
    if (!plugin || typeof plugin !== 'string') return '';
    const parts = plugin.split('/');
    return parts[0] || '';
  }

  private async fetchLatestVersion(slug: string): Promise<string | null> {
    if (!slug) return null;

    const cached = this.versionCache.get(slug);
    if (cached) return cached.version;

    try {
      const url = `${WP_ORG_API_BASE}/${slug}.json`;
      const response = await firstValueFrom(
        this.httpService.get<WpOrgPluginInfo>(url, {
          timeout: REQUEST_TIMEOUT,
        }),
      );

      const version = response.data?.version ?? null;
      if (version) {
        this.versionCache.set(slug, { version });
      }
      return version;
    } catch {
      return null;
    }
  }

  /**
   * Slugs conhecidos de plugins de tradução (ordem de prioridade para exibição).
   */
  private static readonly TRANSLATION_PLUGIN_SLUGS: Record<string, string> = {
    'translatex': 'Translatex',
    'wpml-multilingual-cms': 'WPML',
    'polylang': 'Polylang',
    'weglot': 'Weglot',
    'translatepress-multilingual': 'TranslatePress',
    'gtranslate': 'GTranslate',
    'loco-translate': 'Loco Translate',
  };

  /**
   * Busca o plugin de tradução ativo para um site (sob demanda).
   * Retorna o nome do plugin ou null se nenhum for encontrado.
   */
  async getTranslationPlugin(
    domain: string,
    user_name: string,
    wordpress_api_key: string,
  ): Promise<string | null> {
    try {
      const plugins = await this.fetchPluginsFromSite(
        domain,
        user_name,
        wordpress_api_key,
      );
      const activePlugins = plugins.filter((p) => p.status === 'active');
      for (const p of activePlugins) {
        const slug = this.extractSlug(p.plugin).toLowerCase();
        const displayName =
          WordPressPluginsService.TRANSLATION_PLUGIN_SLUGS[slug];
        if (displayName) {
          return displayName;
        }
      }
      return null;
    } catch {
      return null;
    }
  }

  private async enrichPluginWithLatestVersion(
    wpPlugin: WpPlugin,
  ): Promise<PluginAuditItem> {
    const slug = this.extractSlug(wpPlugin.plugin);
    const latestVersion = slug ? await this.fetchLatestVersion(slug) : null;

    const isLatestVersion: boolean | null =
      latestVersion === null ? null : wpPlugin.version === latestVersion;

    return {
      plugin: wpPlugin.plugin,
      name: wpPlugin.name,
      version: wpPlugin.version,
      latestVersion,
      isLatestVersion,
      status: wpPlugin.status,
    };
  }
}
