import { Injectable } from '@nestjs/common';
// import * as PDFDocument from 'pdfkit';
import PDFDocument from 'pdfkit';
import { writeToString } from '@fast-csv/format';
import { CampaignMetricsService } from 'src/modules/campaign-metrics/campaign-metrics.service';

@Injectable()
export class ReportService {
  constructor (private readonly campaignMetricsService: CampaignMetricsService) {}
  pdf(infoReport): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument();
      const chunks: Buffer[] = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => {
        const result = Buffer.concat(chunks);
        resolve(result);
      });

      doc.on('error', (err) => reject(err));
      const fontText = 14;
      doc.fontSize(20).text('Resultado das campanhas', { align: 'center' });
      doc.moveDown();
      doc.fontSize(20).text('Resultado das campanhas');
      doc.moveDown();
      doc.fontSize(fontText).text('Produto A - Quantidade: 10');
      doc.text('Produto B - Quantidade: 5');
      doc.text('------------------------------------');
      doc.moveDown();
      doc.end();
    });
  }

  async csv(infoReport) {
    const csv = await writeToString(infoReport, { headers: true });
    return csv;
  }

  formatInfoReport(infoReport) {
    const data: any[] = [];

    for (let i = 0; i < infoReport.length; i++) {      
      const {
        project, 
        manager, 
        campaignId,
        idPost,
        country,
        impressions,
        clicks,
        ctr,
        cpc,
        investment,
        revenue,
        cpr,
        ecpm,
        viewability,
        efficient_traffic,
        profit,
        roi,
        resultCampaign,
        createdAt,
        updatedAt,
        actions,
        origin
      } = infoReport[i];

      const payloadReport: any = { 
        project, 
        manager, 
        id_campaign: campaignId,
        id_post: idPost,
        country,
        impressions,
        clicks,
        ctr,
        cpc,
        investment,
        revenue,
        cpr,
        ecpm,
        viewability,
        efficient_traffic,
        profit,
        roi,
        resultCampaign,
        createdAt,
        updatedAt,
        actions,
        origin
      }

      data.push(payloadReport)
    }

    return data;
  }

  async generate(type: string = 'csv'): Promise<typeof PDFDocument | string> {
    if (!type.length) {
      throw new Error('info type report');
    }

    const campaignMetrics = [];
    const infoReport = this.formatInfoReport(campaignMetrics);

    const formatsReports = {
      csv: await this.csv(infoReport),
    };

    return await formatsReports[type];
  }
}
