import { Controller, Get, Query } from '@nestjs/common';
import { DailyClosingCronService } from './finance/daily_closing.cron.service';
import { DailyFinanceCronService } from './finance/daily-finance-cron.service';
import { CampaignMetricsCron } from './campaign/campaign-metrics-cron.service';

@Controller('cron')
export class CronController {
  constructor(
    private readonly campaignMetricsCron: CampaignMetricsCron,
    private readonly dailyClosingCron: DailyClosingCronService,
    private readonly dailyFinanceCron: DailyFinanceCronService,
  ) {}

  @Get('/run')
  runCron(
    @Query('mode') mode?: 'historical' | 'yesterday' | 'realtime',
    @Query('start_date') startDate?: string,
    @Query('end_date') endDate?: string,
  ) {
    const cronMode = mode || 'historical';
    console.log(
      `Recebida solicitação para processamento de dados (${cronMode})`,
      startDate,
      endDate,
    );
    if (cronMode === 'historical') {
      if (startDate && endDate) {
        console.log(
          `Iniciando processamento histórico com datas customizadas: ${startDate} - ${endDate}`,
        );
        void this.campaignMetricsCron.execute('historical', startDate, endDate);
        return {
          message: 'Processamento histórico iniciado com datas customizadas',
          startDate,
          endDate,
        };
      }
      void this.campaignMetricsCron.execute('historical');
      return { message: 'Processamento histórico iniciado' };
    } else if (cronMode === 'yesterday') {
      void this.campaignMetricsCron.execute('yesterday');
      return { message: 'Processamento de ontem iniciado' };
    } else if (cronMode === 'realtime') {
      void this.campaignMetricsCron.execute('realtime');
      return { message: 'Processamento em tempo real iniciado' };
    } else {
      return { message: 'Modo de cron inválido', mode: cronMode };
    }
  }

  @Get('/run-daily-closing')
  runDailyClosing(@Query('month') month?: string) {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;
    const currentDay = now.getDate();

    let selectedMonth = currentMonth;

    if (month) {
      const parsedMonth = Number(month);
      if (
        !Number.isInteger(parsedMonth) ||
        parsedMonth < 1 ||
        parsedMonth > 12
      ) {
        return {
          message: 'Mês inválido. Informe um valor entre 1 e 12.',
          month,
        };
      }
      selectedMonth = parsedMonth;
    }

    // Calcular corretamente o primeiro e último dia do mês selecionado
    const firstDayOfMonth = 1;
    const lastDayOfMonth = new Date(currentYear, selectedMonth, 0).getDate();

    // Se for o mês atual, processar apenas até hoje. Caso contrário, processar o mês inteiro
    const maxDay =
      selectedMonth === currentMonth
        ? Math.min(currentDay, lastDayOfMonth)
        : lastDayOfMonth;

    const monthString = String(selectedMonth).padStart(2, '0');

    console.log(
      `[DAILY-CLOSING] Configuração: ano=${currentYear}, mês=${selectedMonth}, dias=${firstDayOfMonth} até ${maxDay}`,
    );

    // Iniciar processamento em background
    void this.processDailyClosingAsync(
      currentYear,
      selectedMonth,
      maxDay,
      monthString,
    );

    return {
      message: 'Processamento do daily closing iniciado em background',
      month: selectedMonth,
      year: currentYear,
      firstDay: firstDayOfMonth,
      lastDay: maxDay,
      totalDays: maxDay,
      status: 'processing',
    };
  }

  private async processDailyClosingAsync(
    currentYear: number,
    selectedMonth: number,
    maxDay: number,
    monthString: string,
  ) {
    console.log(
      `[DAILY-CLOSING-MANUAL] Início | mês=${monthString}/${currentYear} | dias=1 até ${maxDay}`,
    );

    const processedDays: string[] = [];
    const errors: Array<{ day: string; error: string; retries: number }> = [];

    // Sempre começar do dia 1 do mês selecionado
    for (let day = 1; day <= maxDay; day++) {
      const dayString = String(day).padStart(2, '0');
      const targetDay = `${currentYear}-${monthString}-${dayString}`;
      const remainingDays = maxDay - day;

      // Validação: se o dia sendo processado é maior que hoje, interromper
      const targetDate = new Date(targetDay);
      const today = new Date();
      today.setHours(23, 59, 59, 999); // Fim do dia atual

      if (targetDate > today) {
        console.log(
          `[DAILY-CLOSING-MANUAL] Interrompendo processamento | ${targetDay} é maior que hoje (${today.toISOString().slice(0, 10)})`,
        );
        break;
      }

      console.log(
        `[DAILY-CLOSING-MANUAL] Dia ${day}/${maxDay} | processando=${targetDay} | faltam=${remainingDays}`,
      );

      let success = false;
      let retryCount = 0;
      const maxRetries = 3;

      while (!success && retryCount < maxRetries) {
        try {
          if (retryCount > 0) {
            console.log(
              `[DAILY-CLOSING-MANUAL] ${targetDay} -> tentativa ${retryCount + 1}/${maxRetries}`,
            );
          }

          await this.dailyClosingCron.execute(targetDay);
          processedDays.push(targetDay);
          success = true;

          if (retryCount > 0) {
            console.log(
              `[DAILY-CLOSING-MANUAL] ${targetDay} -> sucesso após ${retryCount + 1} tentativa(s)`,
            );
          }
        } catch (error) {
          retryCount++;
          const errorMsg =
            error instanceof Error ? error.message : 'Erro desconhecido';

          console.error(
            `[DAILY-CLOSING-MANUAL] ${targetDay} -> erro na tentativa ${retryCount}/${maxRetries}`,
            errorMsg,
          );

          if (retryCount < maxRetries) {
            console.log(
              `[DAILY-CLOSING-MANUAL] ${targetDay} -> aguardando 2 minutos antes do retry`,
            );
            await new Promise((resolve) => setTimeout(resolve, 120000)); // 2 minutos
          } else {
            errors.push({
              day: targetDay,
              error: errorMsg,
              retries: retryCount,
            });
          }
        }
      }
    }

    console.log(
      `[DAILY-CLOSING-MANUAL] Finalizado | mês=${monthString}/${currentYear} | processados=${processedDays.length} | erros=${errors.length}`,
    );

    if (errors.length > 0) {
      console.error(
        `[DAILY-CLOSING-MANUAL] Dias com erro após todas as tentativas:`,
        errors,
      );
    }
  }

  @Get('/run-daily-finance')
  async runDailyFinance(@Query('month') month?: string) {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;
    const currentDay = now.getDate();

    let selectedMonth = currentMonth;

    if (month) {
      const parsedMonth = Number(month);
      if (
        !Number.isInteger(parsedMonth) ||
        parsedMonth < 1 ||
        parsedMonth > 12
      ) {
        return {
          message: 'Mês inválido. Informe um valor entre 1 e 12.',
          month,
        };
      }
      selectedMonth = parsedMonth;
    }

    // Calcular corretamente o primeiro e último dia do mês selecionado
    const firstDayOfMonth = 1;
    const lastDayOfMonth = new Date(currentYear, selectedMonth, 0).getDate();

    // Se for o mês atual, processar apenas até hoje. Caso contrário, processar o mês inteiro
    const maxDay =
      selectedMonth === currentMonth
        ? Math.min(currentDay, lastDayOfMonth)
        : lastDayOfMonth;

    const monthString = String(selectedMonth).padStart(2, '0');

    console.log(
      `[DAILY-FINANCE] Configuração: ano=${currentYear}, mês=${selectedMonth}, dias=${firstDayOfMonth} até ${maxDay}`,
    );

    // Implementar retry com máximo 3 tentativas e intervalo de 2 minutos
    let success = false;
    let retryCount = 0;
    const maxRetries = 3;
    let lastError: string | null = null;

    while (!success && retryCount < maxRetries) {
      try {
        if (retryCount > 0) {
          console.log(
            `[DAILY-FINANCE] Tentativa ${retryCount + 1}/${maxRetries} após erro: ${lastError}`,
          );
        }

        // Iniciar processamento
        await this.processDailyFinanceAsync(
          currentYear,
          selectedMonth,
          maxDay,
          monthString,
        );
        success = true;

        return {
          message: `Processamento do daily finance concluído com sucesso${retryCount > 0 ? ` após ${retryCount + 1} tentativa(s)` : ''}`,
          month: selectedMonth,
          year: currentYear,
          firstDay: firstDayOfMonth,
          lastDay: maxDay,
          totalDays: maxDay,
          status: 'completed',
          attempts: retryCount + 1,
        };
      } catch (error) {
        retryCount++;
        lastError =
          error instanceof Error ? error.message : 'Erro desconhecido';

        console.error(
          `[DAILY-FINANCE] Erro na tentativa ${retryCount}/${maxRetries}:`,
          lastError,
        );

        if (retryCount < maxRetries) {
          console.log(
            `[DAILY-FINANCE] Aguardando 2 minutos antes da próxima tentativa...`,
          );
          await new Promise((resolve) => setTimeout(resolve, 120000)); // 2 minutos
        }
      }
    }

    // Se chegou aqui, todas as tentativas falharam
    console.error(
      `[DAILY-FINANCE] Falhou após ${maxRetries} tentativas. Último erro: ${lastError}`,
    );

    return {
      message: `Processamento do daily finance falhou após ${maxRetries} tentativas`,
      month: selectedMonth,
      year: currentYear,
      firstDay: firstDayOfMonth,
      lastDay: maxDay,
      totalDays: maxDay,
      status: 'failed',
      attempts: maxRetries,
      lastError,
    };
  }

  private async processDailyFinanceAsync(
    currentYear: number,
    selectedMonth: number,
    maxDay: number,
    monthString: string,
  ) {
    console.log(
      `[DAILY-FINANCE-MANUAL] Início | mês=${monthString}/${currentYear} | dias=1 até ${maxDay}`,
    );

    const processedDays: string[] = [];
    const errors: Array<{ day: string; error: string; retries: number }> = [];

    // Sempre começar do dia 1 do mês selecionado
    for (let day = 1; day <= maxDay; day++) {
      const dayString = String(day).padStart(2, '0');
      const targetDay = `${currentYear}-${monthString}-${dayString}`;
      const remainingDays = maxDay - day;

      // Validação: se o dia sendo processado é maior que hoje, interromper
      const targetDate = new Date(targetDay);
      const today = new Date();
      today.setHours(23, 59, 59, 999); // Fim do dia atual

      if (targetDate > today) {
        console.log(
          `[DAILY-FINANCE-MANUAL] Interrompendo processamento | ${targetDay} é maior que hoje (${today.toISOString().slice(0, 10)})`,
        );
        break;
      }

      console.log(
        `[DAILY-FINANCE-MANUAL] Dia ${day}/${maxDay} | processando=${targetDay} | faltam=${remainingDays}`,
      );

      let success = false;
      let retryCount = 0;
      const maxRetries = 3;

      while (!success && retryCount < maxRetries) {
        try {
          if (retryCount > 0) {
            console.log(
              `[DAILY-FINANCE-MANUAL] ${targetDay} -> tentativa ${retryCount + 1}/${maxRetries}`,
            );
          }
          console.log(
            `[DAILY-FINANCE-MANUAL] ${targetDay} -> iniciando execução do daily finance`,
          );
          await this.dailyFinanceCron.execute(targetDay);
          processedDays.push(targetDay);
          success = true;

          if (retryCount > 0) {
            console.log(
              `[DAILY-FINANCE-MANUAL] ${targetDay} -> sucesso após ${retryCount + 1} tentativa(s)`,
            );
          }
        } catch (error) {
          retryCount++;
          const errorMsg =
            error instanceof Error ? error.message : 'Erro desconhecido';

          console.error(
            `[DAILY-FINANCE-MANUAL] ${targetDay} -> erro na tentativa ${retryCount}/${maxRetries}`,
            errorMsg,
          );

          if (retryCount < maxRetries) {
            console.log(
              `[DAILY-FINANCE-MANUAL] ${targetDay} -> aguardando 2 minutos antes do retry`,
            );
            await new Promise((resolve) => setTimeout(resolve, 120000)); // 2 minutos
          } else {
            errors.push({
              day: targetDay,
              error: errorMsg,
              retries: retryCount,
            });
          }
        }
      }
    }

    console.log(
      `[DAILY-FINANCE-MANUAL] Finalizado | mês=${monthString}/${currentYear} | processados=${processedDays.length} | erros=${errors.length}`,
    );

    if (errors.length > 0) {
      console.error(
        `[DAILY-FINANCE-MANUAL] Dias com erro após todas as tentativas:`,
        errors,
      );
    }
  }

  @Get('/run-once')
  runOnce() {
    console.log('[CRON-ONCE] Iniciando execução uma única vez das duas crons');

    // Disparar em background
    void this.executeOnceAsync();

    return {
      message:
        'Execução das crons iniciada em background (daily-closing + daily-finance para dia anterior)',
      status: 'processing',
      startedAt: new Date().toString(),
    };
  }

  private async executeOnceAsync() {
    const startedAt = Date.now();
    console.log('[CRON-ONCE] Iniciando daily-closing');

    try {
      await this.dailyClosingCron.execute();
      const closingDuration = Date.now() - startedAt;
      console.log(
        `[CRON-ONCE] daily-closing concluído | duração=${closingDuration}ms`,
      );
    } catch (error) {
      console.error(
        '[CRON-ONCE] Erro no daily-closing',
        error instanceof Error ? error.message : error,
      );
    }

    console.log('[CRON-ONCE] Iniciando daily-finance');

    try {
      await this.dailyFinanceCron.execute();
      const totalDuration = Date.now() - startedAt;
      console.log(
        `[CRON-ONCE] daily-finance concluído | duração_total=${totalDuration}ms`,
      );
    } catch (error) {
      console.error(
        '[CRON-ONCE] Erro no daily-finance',
        error instanceof Error ? error.message : error,
      );
    }

    const totalDuration = Date.now() - startedAt;
    console.log(
      `[CRON-ONCE] Execução completa | duração_total=${totalDuration}ms`,
    );
  }
}
