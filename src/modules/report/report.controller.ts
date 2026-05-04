import { Controller, Get, Param, Res } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiParam, ApiProduces, ApiResponse } from '@nestjs/swagger';
import { ReportService } from './report.service';
import { Response } from 'express';

type ReportType = 'pdf' | 'csv';

@ApiTags('reports')
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportService: ReportService) {}

  @Get(':fileType')
  @ApiOperation({ summary: 'Gerar relatório em PDF ou CSV' })
  @ApiParam({
    name: 'fileType',
    enum: ['pdf', 'csv'],
    description: 'Tipo do relatório a ser gerado',
  })
  @ApiProduces('application/pdf', 'text/csv')
  @ApiResponse({
    status: 200,
    description: 'Relatório gerado com sucesso',
    content: {
      'application/pdf': {
        schema: { type: 'string', format: 'binary' },
      },
      'text/csv': {
        schema: { type: 'string', format: 'binary' },
      },
    },
  })
  async generate(
    @Param('fileType') fileType: ReportType,
    @Res() res: Response,
  ) {
    const type = fileType;
    if (!type) {
      throw new Error('Invalid report type');
    }

    const report = await this.reportService.generate(type);

    const contentType = {
      pdf: 'application/pdf',
      csv: 'text/csv',
    };

    res.set({
      'Content-Type': contentType[type],
      'Content-Disposition': `inline; filename=report.${type}`,
      'Content-Length': report.length,
    });

    res.send(report);
  }
}
