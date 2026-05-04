import { Injectable } from '@nestjs/common';
import { CampaignMetricsService } from 'src/modules/campaign-metrics/campaign-metrics.service';

@Injectable()
export class NotifyService {
  constructor(private readonly campaignMetricService: CampaignMetricsService) {}

  async getNotify(payload) {
    const { status, message, route } = payload;
    if (status === 'completed') {
      return this.dispatchNotify(message);
    }
  }

  dispatchNotify(service) {
    const notifies = {
      DATA_CAMPAIGN_COLLECTED: {
        fn: [],
      },
    };

    return notifies[service]['fn'];
  }
}
