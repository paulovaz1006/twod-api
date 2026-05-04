type CountriesDTO = {
  country: string;
  revenue: number;
  investment: number;
  cpc: number;
  ctr: number;
  url?: string;
  ecpm: number;
  impressions: number;
  profit: number;
  roi: number;
  activeViewValue?: number;
  defaultUrl?: string;
};

export type MetricsDTO = {
  id: string;
  url: string | undefined;
  defaultUrl?: string;
  postDomain?: string;
  segment: string;
  countries: CountriesDTO[];
  countriesTotals: number;
  totalInvestment: number;
  totalCtr: number;
  totalRevenue?: number;
  totalInvestmentCountries: number;
  ctr: number;
  ecpm: number;
  impressions: number;
  cpc: number;
  profit: number;
  roi: number;
  activeViewValue: number;
};

export type CampaignMetricsSummaryDTO = {
  totalRevenue: number;
  totalInvestment: number;
  profitManager: number;
  profit: number;
  roiPercentage: number;
  totalActiveView: number;
};

export type CampaignMetricsResponseDTO = {
  data: MetricsDTO[];
  summary: CampaignMetricsSummaryDTO;
};
