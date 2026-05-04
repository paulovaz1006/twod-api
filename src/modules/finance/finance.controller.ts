import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  Patch,
  Put,
  Post,
  Param,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { FinanceService } from './finance.service';
import {
  CreateFinanceExpenseDto,
  CreateFinanceGoalDto,
  UpdateFinanceExpenseDto,
  UpdateFinanceGoalDto,
  UpdateMonthlyClosingMetaDto,
} from './finance.dto';
import {
  FinanceCompanyInfo,
  FinanceCompanyExpense,
  FinanceCompanyExpenseGroup,
  FinanceGoal,
  FinanceGrossValues,
  FinanceManagerRow,
} from './finance.types';
import { TokenService } from '../auth/jwt/token.service';
import * as jwt from 'jsonwebtoken';
import { AuthService } from '../auth/auth/auth.service';

@ApiTags('finance')
@Controller('finance')
export class FinanceController {
  constructor(
    private readonly financeService: FinanceService,
    private readonly authService: AuthService,
  ) {}

  @Get('dashboard-values')
  async getDashboardValues(@Query('month') month?: string): Promise<any> {
    return this.financeService.getDashboardValues(month);
  }

  @Get('monthly-closing')
  async getMonthlyClosing(
    @Query('month') month?: string,
    @Headers('authorization') token?: string,
  ): Promise<FinanceManagerRow[]> {
    await this.authService.decodeToken(token || '');
    return this.financeService.getFinanceMonthlyClosing(month);
  }

  @Get('company')
  async getCompanyInfo(
    @Query('start_date') startDate?: string,
    @Query('end_date') endDate?: string,
    @Headers('authorization') token?: string,
  ): Promise<FinanceCompanyInfo> {
    return this.financeService.getFinanceCompanyInfo();
  }
  @Get('expense-types')
  async getExpenseTypes(): Promise<any[]> {
    return this.financeService.getExpenseTypes();
  }

  @Get('expenses')
  async getExpenses(
    @Query('month') month?: string,
    @Headers('authorization') token?: string,
  ): Promise<FinanceCompanyExpenseGroup[]> {
    return this.financeService.getFinanceExpenses(month);
  }

  @Get('expenses-month')
  async getExpensesPreviousMonth(@Query('month') month?: string): Promise<any> {
    return this.financeService.getFinanceExpensesPreviousMonth(month);
  }

  @Post('expenses')
  async createExpense(
    @Body() payload: CreateFinanceExpenseDto,
    @Headers('authorization') token?: string,
  ): Promise<FinanceCompanyExpense> {
    return this.financeService.createFinanceExpense(payload);
  }

  @Put('expenses/:id')
  async updateExpense(
    @Param('id') id: string,
    @Body() payload: UpdateFinanceExpenseDto,
  ): Promise<FinanceCompanyExpense> {
    return this.financeService.updateFinanceExpense(id, payload);
  }

  @Delete('expenses/:id')
  async deleteExpense(@Param('id') id: string): Promise<void> {
    await this.financeService.deleteFinanceExpense(id);
  }

  @Get('gross-values')
  async getGrossValues(
    @Query('start_date') startDate?: string,
    @Query('end_date') endDate?: string,
    @Headers('authorization') token?: string,
  ): Promise<FinanceGrossValues> {
    return this.financeService.getFinanceGrossValues(startDate, endDate);
  }

  @Get('goal')
  async getGoal(
    @Query('start_date') startDate?: string,
    @Query('end_date') endDate?: string,
    @Headers('authorization') token?: string,
  ): Promise<FinanceGoal> {
    return this.financeService.getFinanceGoal(startDate, endDate);
  }

  @Post('goal')
  async createGoal(
    @Body() payload: CreateFinanceGoalDto,
    @Headers('authorization') token?: string,
  ): Promise<FinanceGoal> {
    return this.financeService.createFinanceGoal(payload);
  }

  @Put('goal/:id')
  async updateGoal(
    @Param('id') id: string,
    @Body() payload: UpdateFinanceGoalDto,
    @Headers('authorization') token?: string,
  ): Promise<FinanceGoal> {
    return this.financeService.updateFinanceGoal(id, payload);
  }

  @Patch('monthly-closing/meta')
  async updateMonthlyClosingMeta(
    @Body() payload: UpdateMonthlyClosingMetaDto,
    @Headers('authorization') token?: string,
  ): Promise<any> {
    return this.financeService.updateMonthlyClosingMeta(payload);
  }

  @Get('manager-daily-closing')
  async getManagerDailyClosing(@Query('month') month?: string): Promise<any> {
    return this.financeService.getManagerDailyClosing(month);
  }
}
