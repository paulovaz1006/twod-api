export class SiteEnrichedResponseDto {
  id: number;
  domain: string;
  name: string | null;
  cover_photo: string | null;
  status: 'ativo' | 'inativo';
  manager: { id: number; email: string } | null;
  revenue: number;
  investment: number;
  profit: number;
  commission: number;
  roi: number;
  price_rule: string;
  translation: string | null;
  language: string | null;
  one_press_login_url: string;
}
