import { Injectable } from '@nestjs/common';
import { FinanceService } from 'src/modules/finance/finance.service';

@Injectable()
export class DailyFinanceCronService {
  constructor(private readonly financeService: FinanceService) {}

  async execute(day?: string): Promise<void> {
    const startedAt = Date.now();
    try {
      // Se não especificar dia, usa dia anterior (yesterday)
      let processDay = day;
      if (!processDay) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        processDay = yesterday.toISOString().slice(0, 10);
      }

      console.log(`[DAILY-FINANCE] Início | processando dia=${processDay}`);

      const result =
        await this.financeService.saveDailyFinanceMetrics(processDay);

      const durationMs = Date.now() - startedAt;

      if (!result) {
        console.log(
          `[DAILY-FINANCE] Nenhum dado | dia=${processDay} | duração_ms=${durationMs} | mensagem=Nenhum dado agregado encontrado`,
        );
        return;
      }

      if (result.success) {
        console.log(
          `[DAILY-FINANCE] OK | dia=${processDay} | duração_ms=${durationMs} | registros_salvos=1`,
          result.saved,
        );
      } else {
        console.log(
          `[DAILY-FINANCE] Aviso | dia=${processDay} | duração_ms=${durationMs}`,
          result.message,
        );
      }
    } catch (error) {
      const durationMs = Date.now() - startedAt;
      console.error(
        `[DAILY-FINANCE] ERRO | duração_ms=${durationMs}`,
        error instanceof Error ? error.message : error,
      );
      throw error;
    }
  }
}
