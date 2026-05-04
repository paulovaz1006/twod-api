import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FinanceCompany } from 'src/entities/finance-company.entity';
import { TbExpense } from 'src/entities/expense.entity';
import { TbExpenseType } from 'src/entities/expense_type.entity';
import { CompanyRoi } from 'src/entities/company-roi.entity';
import { User } from 'src/entities/user.entity';
import { InfoUser } from 'src/entities/info-user.entity';
import {
  FinanceCompanyInfo,
  FinanceGoal,
  FinanceGrossValues,
  FinanceManagerRow,
} from './finance.types';
import {
  CreateFinanceExpenseDto,
  CreateFinanceGoalDto,
  UpdateFinanceExpenseDto,
  UpdateFinanceGoalDto,
} from './finance.dto';
import { ReportCampaignMetric } from 'src/entities/report-campaign-metric.entity';
import { TbFinanceManagerDailyClosing } from 'src/entities/finance-manager-daily-closing.entity';
import { UpdateMonthlyClosingMetaDto } from './finance.dto';

@Injectable()
export class FinanceService {
  constructor(
    @InjectRepository(FinanceCompany)
    private readonly financeRepository: Repository<FinanceCompany>,
    @InjectRepository(TbExpense)
    private readonly expenseRepository: Repository<TbExpense>,
    @InjectRepository(TbExpenseType)
    private readonly expenseTypeRepository: Repository<TbExpenseType>,
    @InjectRepository(CompanyRoi)
    private readonly companyRoiRepository: Repository<CompanyRoi>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(InfoUser)
    private readonly infoUserRepository: Repository<InfoUser>,
    @InjectRepository(ReportCampaignMetric)
    private readonly reportCampaignMetricRepository: Repository<ReportCampaignMetric>,
    @InjectRepository(TbFinanceManagerDailyClosing)
    private readonly totalFinanceManagerDailyClosingRepository: Repository<TbFinanceManagerDailyClosing>,
    @InjectRepository(CompanyRoi)
    private readonly financeCompanyRoiRepository: Repository<CompanyRoi>,
  ) {}

  async getDashboardValues(month?: string): Promise<any> {
    // Busca os valores financeiros agregados do mês inteiro
    const now = new Date();
    const currentYear = now.getFullYear();
    let selectedMonth = now.getMonth() + 1;

    if (month) {
      const normalizedMonth = month.trim();
      if (/^\d{1,2}$/.test(normalizedMonth)) {
        const numericMonth = Number(normalizedMonth);
        if (numericMonth >= 1 && numericMonth <= 12) {
          selectedMonth = numericMonth;
        }
      }
    }

    const monthStart = new Date(currentYear, selectedMonth - 1, 1);
    const monthEnd = new Date(currentYear, selectedMonth, 0);

    const dashboardQuery = `
      SELECT
        /* ================= FINANCE (MÊS PASSADO) ================= */
        (
          SELECT COALESCE(SUM(fc.total_revenue), 0)
          FROM main_painel.tb_finance_company fc
          WHERE fc.company_id = 1
            AND fc.reference_month >= $1
            AND fc.reference_month <= $2
        ) AS total_revenue,

        (
          SELECT COALESCE(SUM(fc.total_investment), 0)
          FROM main_painel.tb_finance_company fc
          WHERE fc.company_id = 1
            AND fc.reference_month >= $1
            AND fc.reference_month <= $2
        ) AS total_investment,

        (
          SELECT COALESCE(SUM(fc.total_profit), 0)
          FROM main_painel.tb_finance_company fc
          WHERE fc.company_id = 1
            AND fc.reference_month >= $1
            AND fc.reference_month <= $2
        ) AS total_profit,

        (
          SELECT COALESCE(SUM(fc.total_commissions), 0)
          FROM main_painel.tb_finance_company fc
          WHERE fc.company_id = 1
            AND fc.reference_month >= $1
            AND fc.reference_month <= $2
        ) AS total_commissions,

        (
          SELECT COALESCE(SUM(tfmc.total_active_view), 0)
          FROM main_painel.tb_finance_manager_daily_closing tfmc
          WHERE tfmc.date_reference >= $1
            AND tfmc.date_reference <= $2
        ) AS total_active_view,

        /* ================= ROI CORRETO (SEM MÉDIA) ================= */
        (
          SELECT
            COALESCE(
              (
                (
                  SUM(fc.total_revenue)
                  - SUM(fc.total_investment)
                  - SUM(fc.total_commissions)
                )
                / NULLIF(SUM(fc.total_investment), 0)
              ) * 100 * 0.9,
              0
            )
          FROM main_painel.tb_finance_company fc
          WHERE fc.company_id = 1
            AND fc.reference_month >= $1
            AND fc.reference_month <= $2
        ) AS roi_percentage,

        /* ================= ROI TARGET META ================= */
        (
          SELECT COALESCE(roi_target, 0)
          FROM main_painel.tb_company_roi
          WHERE company_id = 1
            AND reference_date >= $1
            AND reference_date <= $2
          LIMIT 1
        ) AS roi_target,

        /* ================= EXPENSES ================= */
        -- Fixed (sempre todos os meses)
        (
          SELECT COALESCE(SUM(e.amount), 0)
          FROM main_painel.tb_expenses e
          JOIN main_painel.tb_expense_types et ON et.id = e.expense_type_id
          WHERE e.company_id = 1
            AND et.name = 'Fixed Expenses'
        ) AS "fixed_expenses",

        -- Employee (mês passado)
        (
          SELECT COALESCE(SUM(e.amount), 0)
          FROM main_painel.tb_expenses e
          JOIN main_painel.tb_expense_types et ON et.id = e.expense_type_id
          WHERE e.company_id = 1
            AND et.name = 'Employee Expenses'
            AND e.reference_month >= $1
            AND e.reference_month <= $2
        ) AS "employee_expenses",

        -- Extra (mês passado)
        (
          SELECT COALESCE(SUM(e.amount), 0)
          FROM main_painel.tb_expenses e
          JOIN main_painel.tb_expense_types et ON et.id = e.expense_type_id
          WHERE e.company_id = 1
            AND et.name = 'Extra Expenses'
            AND e.reference_month >= $1
            AND e.reference_month <= $2
        ) AS "extra_expenses";
    `;

    const rows = await this.financeRepository.query(dashboardQuery, [
      monthStart,
      monthEnd,
    ]);

    const data = rows[0] || {};

    const totalRevenue = Number(data.total_revenue || 0);
    const totalInvestment = Number(data.total_investment || 0);
    const totalCommissions = Number(data.total_commissions || 0);
    const totalActiveView = Number(data.total_active_view || 0);
    const roiPercentage = Number(data.roi_percentage || 0);
    const roiTarget = Number(data.roi_target || 0);
    const fixedExpenses = Number(data.fixed_expenses || 0);
    const employeeExpenses = Number(data.employee_expenses || 0);
    const extraExpenses = Number(data.extra_expenses || 0);

    // Calcular lucro líquido
    const netProfit =
      totalRevenue -
      totalInvestment -
      totalCommissions -
      fixedExpenses -
      employeeExpenses -
      extraExpenses;

    return {
      id: null,
      total_revenue: totalRevenue,
      total_investment: totalInvestment,
      total_commission: totalCommissions,
      total_active_view: totalActiveView,
      fixed_expenses: fixedExpenses,
      employee_expenses: employeeExpenses,
      extra_expenses: extraExpenses,
      net_profit: netProfit,
      roi_percentage: Number(roiPercentage.toFixed(2)),
      roi_target: Number(roiTarget.toFixed(2)),
      date_reference: monthEnd,
    };
  }
  async getExpenseTypes(): Promise<any[]> {
    return this.expenseTypeRepository.find();
  }
  async getFinanceMonthlyClosing(month?: string): Promise<FinanceManagerRow[]> {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;

    let selectedMonth = currentMonth;

    if (month) {
      const normalizedMonth = month.trim();
      if (/^\d{1,2}$/.test(normalizedMonth)) {
        const numericMonth = Number(normalizedMonth);
        if (numericMonth >= 1 && numericMonth <= 12) {
          selectedMonth = numericMonth;
        }
      }
    }

    const monthStart = new Date(currentYear, selectedMonth - 1, 1);
    const monthEnd = new Date(currentYear, selectedMonth, 1);

    const query = `
      SELECT
        tfmc.manager_id AS manager_id,
        COALESCE(tiu.full_name, 'Unknown Manager') AS manager_name,

        SUM(tfmc.total_revenue) AS total_revenue,
        SUM(tfmc.total_investment) AS total_investment,

        -- lucro real já descontando ActiveView
        (SUM(tfmc.total_revenue) * 0.9 - SUM(tfmc.total_investment)) AS total_profit,

        SUM(tfmc.total_commission) AS total_commission,

        CASE 
          WHEN SUM(tfmc.total_investment) > 0 THEN
            (
              (SUM(tfmc.total_revenue) * 0.9 - SUM(tfmc.total_investment))
              / SUM(tfmc.total_investment)
            ) * 100
          ELSE 0
        END AS roi_percentage

      FROM main_painel.tb_finance_manager_daily_closing tfmc
      LEFT JOIN main_painel.tb_user tu ON tu.id::varchar = tfmc.manager_id
      LEFT JOIN main_painel.tb_info_user tiu ON tiu.user_id = tu.id
      WHERE tfmc.date_reference >= $1
        AND tfmc.date_reference < $2
      GROUP BY tfmc.manager_id, tiu.full_name
      ORDER BY tiu.full_name ASC;
    `;
    const rows = await this.financeRepository.query(query, [
      monthStart,
      monthEnd,
    ]);

    return rows.map((row) => ({
      id: String(row.manager_id || ''),
      manager: {
        avatarUrl: '',
        name: row.manager_name || 'Unknown',
        role: 'Manager',
      },
      projects: [],
      revenue: Number(row.total_revenue || 0),
      investment: Number(row.total_investment || 0),
      profit: Number(row.total_profit || 0),
      commission: Number(row.total_commission || 0),
      roi: Number(row.roi_percentage || 0),
      payoneer: '',
      status: 'active',
      hidden: false,
    }));
  }

  async getFinanceCompanyInfo(): Promise<FinanceCompanyInfo> {
    const currentMonth = new Date();
    const monthStart = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth(),
      1,
    );
    const monthEnd = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth() + 1,
      0,
    );

    const query = `
      SELECT
        id,
        total_revenue,
        total_investment,
        total_profit,
        total_commissions,
        contingency_amount,
        roi_percentage,
        revshare_percentage
      FROM main_painel.tb_finance_company
      WHERE company_id = 1
        AND reference_month >= $1
        AND reference_month < $2
      ORDER BY reference_month DESC
      LIMIT 1;
    `;

    const rows = await this.financeRepository.query(query, [
      monthStart,
      monthEnd,
    ]);

    if (!rows || rows.length === 0) {
      throw new HttpException(
        { message: 'Finance company info not found' },
        HttpStatus.NOT_FOUND,
      );
    }

    const row = rows[0];

    return {
      id: String(row.id),
      company: {
        avatarUrl: '',
        name: 'twod',
      },
      revenue: Number(row.total_revenue || 0),
      investment: Number(row.total_investment || 0),
      profit: Number(row.total_profit || 0),
      commissions: Number(row.total_commissions || 0),
      contingency: Number(row.contingency_amount || 0),
      roi: Number(row.roi_percentage || 0),
      revshare: Number(row.revshare_percentage || 0),
      hidden: false,
    };
  }

  async getFinanceExpenses(month?: string): Promise<any> {
    const now = new Date();
    const currentYear = now.getFullYear();
    let selectedMonth = now.getMonth() + 1;

    if (month) {
      const normalizedMonth = month.trim();
      if (/^\d{1,2}$/.test(normalizedMonth)) {
        const numericMonth = Number(normalizedMonth);
        if (numericMonth >= 1 && numericMonth <= 12) {
          selectedMonth = numericMonth;
        }
      }
    }

    const monthStart = new Date(currentYear, selectedMonth - 1, 1);
    const monthEnd = new Date(currentYear, selectedMonth, 1);
    const fixedExpenseTypeId = '5e36cf26-eaef-49c2-bce5-cc218ad5fa71';

    const query = this.expenseRepository
      .createQueryBuilder('expense')
      .leftJoinAndSelect('expense.expenseType', 'expenseType')
      .where(
        '(expense.reference_month >= :monthStart AND expense.reference_month < :monthEnd) OR expense.expense_type_id = :fixedExpenseTypeId',
        { monthStart, monthEnd, fixedExpenseTypeId },
      )
      .orderBy('expenseType.name', 'ASC')
      .addOrderBy('expense.reference_month', 'DESC')
      .addOrderBy('expense.created_at', 'DESC');

    const rows = await query.getMany();
    const grouped: { [key: string]: any[] } = {};
    for (const row of rows) {
      const expenseType = row.expenseType?.name || 'Unknown';
      if (!grouped[expenseType]) grouped[expenseType] = [];
      grouped[expenseType].push({
        id: row.id,
        expense_type_id: row.expenseTypeId,
        title: row.title,
        amount: Number(row.amount),
        reference_month: row.referenceMonth,
        created_at: row.createdAt,
        updated_at: row.updatedAt,
      });
    }
    return grouped;
  }

  async getFinanceExpensesPreviousMonth(month?: string): Promise<any> {
    const now = new Date();
    const currentYear = now.getFullYear();
    let selectedMonth = now.getMonth() + 1;

    if (month) {
      const normalizedMonth = month.trim();
      if (/^\d{1,2}$/.test(normalizedMonth)) {
        const numericMonth = Number(normalizedMonth);
        if (numericMonth >= 1 && numericMonth <= 12) {
          selectedMonth = numericMonth;
        }
      }
    }

    // Usar o mês anterior ao informado
    const previousMonth = selectedMonth === 1 ? 12 : selectedMonth - 1;
    const yearToUse = selectedMonth === 1 ? currentYear - 1 : currentYear;

    const monthStart = new Date(yearToUse, previousMonth - 1, 1);
    const monthEnd = new Date(yearToUse, previousMonth, 1);

    // Filtrar todos os expenses (incluindo fixos) apenas pelo mês anterior especificado
    const query = this.expenseRepository
      .createQueryBuilder('expense')
      .leftJoinAndSelect('expense.expenseType', 'expenseType')
      .where(
        'expense.reference_month >= :monthStart AND expense.reference_month < :monthEnd',
        { monthStart, monthEnd },
      )
      .orderBy('expenseType.name', 'ASC')
      .addOrderBy('expense.reference_month', 'DESC')
      .addOrderBy('expense.created_at', 'DESC');

    const rows = await query.getMany();
    const grouped: { [key: string]: any[] } = {};
    for (const row of rows) {
      const expenseType = row.expenseType?.name || 'Unknown';
      if (!grouped[expenseType]) grouped[expenseType] = [];
      grouped[expenseType].push({
        id: row.id,
        expense_type_id: row.expenseTypeId,
        title: row.title,
        amount: Number(row.amount),
        reference_month: row.referenceMonth,
        created_at: row.createdAt,
        updated_at: row.updatedAt,
      });
    }
    return grouped;
  }

  async createFinanceExpense(payload: CreateFinanceExpenseDto): Promise<any> {
    let expenseType: TbExpenseType | undefined;
    if (payload.expense_type_id) {
      const found = await this.expenseTypeRepository.findOne({
        where: { id: payload.expense_type_id },
      });
      expenseType = found ?? undefined;
    }
    if (!expenseType) {
      throw new HttpException(
        { message: 'Expense type not found' },
        HttpStatus.NOT_FOUND,
      );
    }
    const record = this.expenseRepository.create({
      expenseTypeId: expenseType.id,
      expenseType,
      title: payload.title,
      amount: payload.amount,
      referenceMonth: payload.referenceMonth,
    });
    const saved = await this.expenseRepository.save(record);
    return {
      id: saved.id,
      expense_type_id: saved.expenseTypeId,
      title: saved.title,
      amount: Number(saved.amount),
      reference_date: saved.referenceMonth,
      created_at: saved.createdAt,
      updated_at: saved.updatedAt,
    };
  }

  async updateFinanceExpense(
    id: string,
    payload: UpdateFinanceExpenseDto,
  ): Promise<any> {
    const record = await this.expenseRepository.findOne({ where: { id } });
    if (!record) {
      throw new HttpException(
        { message: 'Expense not found' },
        HttpStatus.NOT_FOUND,
      );
    }

    if (payload.title !== undefined) {
      record.title = payload.title;
    }
    if (payload.amount !== undefined) {
      record.amount = payload.amount;
    }
    if (payload.referenceMonth !== undefined) {
      record.referenceMonth = payload.referenceMonth;
    }
    const saved = await this.expenseRepository.save(record);
    return {
      id: saved.id,
      expense_type_id: saved.expenseTypeId,
      title: saved.title,
      amount: Number(saved.amount),
      reference_month: saved.referenceMonth,
      created_at: saved.createdAt,
      updated_at: saved.updatedAt,
    };
  }

  async deleteFinanceExpense(id: string): Promise<void> {
    const record = await this.expenseRepository.findOne({ where: { id } });
    if (!record) {
      throw new HttpException(
        { message: 'Expense not found' },
        HttpStatus.NOT_FOUND,
      );
    }
    await this.expenseRepository.remove(record);
  }

  async getFinanceGrossValues(
    startDate?: string,
    endDate?: string,
  ): Promise<FinanceGrossValues> {
    // Como a nova estrutura não tem payload com gross values,
    // vou buscar os dados diretamente da tabela tb_finance_company
    const query = this.financeRepository
      .createQueryBuilder('finance')
      .orderBy('finance.referenceMonth', 'DESC')
      .addOrderBy('finance.createdAt', 'DESC')
      .limit(1);

    if (startDate) {
      query.andWhere('finance.referenceMonth >= :startDate', { startDate });
    }

    if (endDate) {
      query.andWhere('finance.referenceMonth <= :endDate', { endDate });
    }

    const record = await query.getOne();

    if (!record) {
      throw new HttpException(
        { message: 'Finance gross values not found' },
        HttpStatus.NOT_FOUND,
      );
    }

    // Retornar os valores da tabela como FinanceGrossValues
    return {
      revenue: Number(record.totalRevenue || 0),
      revshare: Number(record.revsharePercentage || 0),
      investment: Number(record.totalInvestment || 0),
      fixedCosts: 0, // Não temos essa informação na tabela company
      payrollCosts: 0, // Não temos essa informação na tabela company
      extraCosts: 0, // Não temos essa informação na tabela company
      contingency: Number(record.contingencyAmount || 0),
      andhy: 0, // Não temos essa informação na tabela company
      commissionsPaid: Number(record.totalCommissions || 0),
    };
  }

  async getFinanceGoal(
    startDate?: string,
    endDate?: string,
  ): Promise<FinanceGoal> {
    const query = this.companyRoiRepository
      .createQueryBuilder('roi')
      .orderBy('roi.reference_month', 'DESC')
      .addOrderBy('roi.created_at', 'DESC')
      .limit(1);

    if (startDate) {
      query.andWhere('roi.reference_month >= :startDate', { startDate });
    }

    if (endDate) {
      query.andWhere('roi.reference_month <= :endDate', { endDate });
    }

    const row = await query.getOne();

    if (!row) {
      throw new HttpException(
        { message: 'Finance goal not found' },
        HttpStatus.NOT_FOUND,
      );
    }

    const formatDate = (date: any) => {
      if (!date) return null;
      const d = typeof date === 'string' ? new Date(date) : date;
      return d instanceof Date && !isNaN(d.getTime())
        ? d.toISOString().slice(0, 10)
        : null;
    };
    const formatDateTime = (date: any) => {
      if (!date) return new Date().toISOString();
      const d = typeof date === 'string' ? new Date(date) : date;
      return d instanceof Date && !isNaN(d.getTime())
        ? d.toISOString()
        : new Date().toISOString();
    };

    return {
      id: String(row.id),
      companyId: row.companyId,
      roiTarget: Number(row.roiTarget || 0),
      referenceDate: formatDate(row.referenceDate),
      createdAt: formatDateTime(row.createdAt),
      updatedAt: formatDateTime(row.updatedAt),
    } as any;
  }

  async createFinanceGoal(payload: CreateFinanceGoalDto): Promise<any> {
    const record = this.companyRoiRepository.create({
      companyId: '1',
      roiTarget: String(payload.roiTarget || 0),
      referenceDate: payload.referenceDate
        ? new Date(payload.referenceDate)
        : null,
    });

    const saved = await this.companyRoiRepository.save(record);

    const formatDate = (date: any) => {
      if (!date) return null;
      const d = typeof date === 'string' ? new Date(date) : date;
      return d instanceof Date && !isNaN(d.getTime())
        ? d.toISOString().slice(0, 10)
        : null;
    };
    const formatDateTime = (date: any) => {
      if (!date) return new Date().toISOString();
      const d = typeof date === 'string' ? new Date(date) : date;
      return d instanceof Date && !isNaN(d.getTime())
        ? d.toISOString()
        : new Date().toISOString();
    };

    return {
      id: String(saved.id),
      companyId: saved.companyId,
      roiTarget: Number(saved.roiTarget || 0),
      referenceDate: formatDate(saved.referenceDate),
      createdAt: formatDateTime(saved.createdAt),
      updatedAt: formatDateTime(saved.updatedAt),
    };
  }

  async updateFinanceGoal(
    id: string,
    payload: UpdateFinanceGoalDto,
  ): Promise<any> {
    const record = await this.companyRoiRepository.findOne({
      where: { id },
    });

    if (!record) {
      throw new HttpException(
        { message: 'Company ROI goal not found' },
        HttpStatus.NOT_FOUND,
      );
    }

    if (payload.roiTarget !== undefined) {
      record.roiTarget = String(payload.roiTarget);
    }
    if (payload.referenceDate !== undefined) {
      record.referenceDate = payload.referenceDate
        ? new Date(payload.referenceDate)
        : null;
    }

    const saved = await this.companyRoiRepository.save(record);

    const formatDate = (date: any) => {
      if (!date) return null;
      const d = typeof date === 'string' ? new Date(date) : date;
      return d instanceof Date && !isNaN(d.getTime())
        ? d.toISOString().slice(0, 10)
        : null;
    };
    const formatDateTime = (date: any) => {
      if (!date) return new Date().toISOString();
      const d = typeof date === 'string' ? new Date(date) : date;
      return d instanceof Date && !isNaN(d.getTime())
        ? d.toISOString()
        : new Date().toISOString();
    };

    return {
      id: String(saved.id),
      companyId: saved.companyId,
      roiTarget: Number(saved.roiTarget || 0),
      referenceDate: formatDate(saved.referenceDate),
      createdAt: formatDateTime(saved.createdAt),
      updatedAt: formatDateTime(saved.updatedAt),
    };
  }

  async updateMonthlyClosingMeta(
    payload: UpdateMonthlyClosingMetaDto,
  ): Promise<any> {
    const { month, roiTarget } = payload;

    const now = new Date();
    const currentYear = now.getFullYear();

    // Validar mês entre 1 e 12
    if (month < 1 || month > 12) {
      throw new HttpException(
        { message: 'Invalid month. Must be between 1 and 12' },
        HttpStatus.BAD_REQUEST,
      );
    }

    const monthStart = new Date(currentYear, month - 1, 1);
    const monthEnd = new Date(currentYear, month, 1);

    try {
      // Tentar atualizar registro existente
      const updateQuery = `
        UPDATE main_painel.tb_company_roi
        SET roi_target = $1, updated_at = NOW()
        WHERE company_id = 1
          AND reference_date >= $2
          AND reference_date < $3
        RETURNING id, reference_date, roi_target;
      `;

      let rows = await this.financeRepository.query(updateQuery, [
        roiTarget,
        monthStart,
        monthEnd,
      ]);

      // Se não atualizou nenhum registro, criar novo
      if (!rows || rows[0].length === 0) {
        const insertQuery = `
          INSERT INTO main_painel.tb_company_roi 
          (company_id, reference_date, roi_target, created_at, updated_at)
          VALUES ($1, $2, $3, NOW(), NOW())
          RETURNING id, reference_date, roi_target;
        `;

        try {
          rows = await this.financeRepository.query(insertQuery, [
            1,
            monthStart,
            roiTarget,
          ]);

          if (!rows || rows.length === 0) {
            throw new HttpException(
              {
                message: 'Failed to create ROI record',
              },
              HttpStatus.INTERNAL_SERVER_ERROR,
            );
          }
        } catch (insertError) {
          console.error(
            'Erro ao inserir novo registro em tb_company_roi:',
            insertError,
          );
          throw new HttpException(
            {
              message: 'Error creating ROI record',
              error: insertError.message,
            },
            HttpStatus.INTERNAL_SERVER_ERROR,
          );
        }
      }

      const row = rows[0];
      return {
        id: row.id,
        referenceDate: row.reference_date,
        roiTarget: Number(row.roi_target),
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      console.error(
        'Erro ao atualizar/criar registro em tb_company_roi:',
        error,
      );
      throw new HttpException(
        {
          message: 'Error updating or creating ROI record',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getManagerDailyClosing(month?: string): Promise<any[]> {
    const now = new Date();
    const currentYear = now.getFullYear();
    let selectedMonth = now.getMonth() + 1;

    if (month) {
      const normalizedMonth = month.trim();
      if (/^\d{1,2}$/.test(normalizedMonth)) {
        const numericMonth = Number(normalizedMonth);
        if (numericMonth >= 1 && numericMonth <= 12) {
          selectedMonth = numericMonth;
        }
      }
    }

    const monthStart = new Date(currentYear, selectedMonth - 1, 1);
    const monthEnd = new Date(currentYear, selectedMonth, 1);

    const query = `
      SELECT
        tfmdc.*,
        COALESCE(tiu.full_name, tu.email, 'Unknown Manager') AS manager_name
      FROM main_painel.tb_finance_manager_daily_closing tfmdc
      LEFT JOIN main_painel.tb_user tu ON tu.id::varchar = tfmdc.manager_id
      LEFT JOIN main_painel.tb_info_user tiu ON tiu.user_id = tu.id
      WHERE tfmdc.date_reference >= $1
        AND tfmdc.date_reference < $2
      ORDER BY tfmdc.date_reference ASC, manager_name ASC;
    `;

    const rows = await this.financeRepository.query(query, [
      monthStart,
      monthEnd,
    ]);

    // Agrupar por dia e depois por manager
    const groupedByDay: { [key: string]: any } = {};
    const dayNamesAbbr = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];

    for (const row of rows) {
      const dateRef = new Date(String(row.date_reference));
      const dayOfMonth = String(dateRef.getDate()).padStart(2, '0');
      const monthFormatted = String(selectedMonth).padStart(2, '0');
      const dataBrief = `${dayOfMonth}/${monthFormatted}`;
      const dayOfWeek = dayNamesAbbr[dateRef.getDay()];

      if (!groupedByDay[dataBrief]) {
        groupedByDay[dataBrief] = {
          data: dataBrief,
          dia: dayOfWeek,
          managers: {},
        };
      }

      const managerName = row.manager_name || 'Unknown Manager';
      groupedByDay[dataBrief].managers[managerName] = {
        manager_id: row.manager_id,
        total_revenue: Number(row.total_revenue || 0),
        total_investment: Number(row.total_investment || 0),
        total_profit: Number(row.total_profit || 0),
        total_commission: Number(row.total_commission || 0),
        roi_percentage: Number(row.roi_percentage || 0),
        date_reference: row.date_reference,
      };
    }

    // Converter para array ordenado por data
    return Object.values(groupedByDay).sort((a, b) => {
      return a.data.localeCompare(b.data);
    });
  }

  async calculateDailyFinanceMetrics(day?: string): Promise<any[]> {
    let selectedDay = new Date().toISOString().slice(0, 10);

    if (day) {
      const normalizedDay = day.trim();
      if (/^\d{4}-\d{2}-\d{2}$/.test(normalizedDay)) {
        selectedDay = normalizedDay;
      }
    }

    const selectedDate = new Date(selectedDay);
    const monthStart = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      1,
    );
    const monthEnd = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth() + 1,
      1,
    );

    // Query que agrupa por manager E calcula o total geral
    const query = `
      SELECT
        tfmc.manager_id AS manager_id,
        COALESCE(tiu.full_name, 'Unknown Manager') AS manager_name,
        SUM(tfmc.total_revenue) AS total_revenue,
        SUM(tfmc.total_investment) AS total_investment,
        SUM(tfmc.total_profit) AS total_profit,
        SUM(tfmc.total_commission) AS total_commission,
        AVG(tfmc.roi_percentage) AS roi_percentage
      FROM main_painel.tb_finance_manager_daily_closing tfmc
      LEFT JOIN main_painel.tb_user tu ON tu.id::varchar = tfmc.manager_id
      LEFT JOIN main_painel.tb_info_user tiu ON tiu.user_id = tu.id
      WHERE tfmc.date_reference >= $1
        AND tfmc.date_reference < $2
      GROUP BY tfmc.manager_id, tiu.full_name
      
      UNION ALL
      
      SELECT
        NULL::varchar AS manager_id,
        'TOTAL' AS manager_name,
        SUM(tfmc.total_revenue) AS total_revenue,
        SUM(tfmc.total_investment) AS total_investment,
        SUM(tfmc.total_profit) AS total_profit,
        SUM(tfmc.total_commission) AS total_commission,
        AVG(tfmc.roi_percentage) AS roi_percentage
      FROM main_painel.tb_finance_manager_daily_closing tfmc
      WHERE tfmc.date_reference >= $1
        AND tfmc.date_reference < $2
      
      ORDER BY manager_name ASC;
    `;

    const rows = await this.financeRepository.query(query, [
      monthStart,
      monthEnd,
    ]);

    return rows;
  }

  async saveDailyFinanceMetrics(day?: string): Promise<any> {
    let selectedDay = new Date().toISOString().slice(0, 10);

    if (day) {
      const normalizedDay = day.trim();
      if (/^\d{4}-\d{2}-\d{2}$/.test(normalizedDay)) {
        selectedDay = normalizedDay;
      }
    }

    const selectedDate = new Date(selectedDay + 'T00:00:00Z');
    const monthStart = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      1,
    );
    const monthEnd = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth() + 1,
      1,
    );

    console.log(
      `Processando métricas do dia ${selectedDay} (agregadas para mês de ${monthStart.toISOString().slice(0, 7)})`,
    );

    // Buscar os dados agregados
    const metrics = await this.calculateDailyFinanceMetrics(selectedDay);

    // Pegar o total (última linha com 'TOTAL')
    const totalMetrics = metrics.find((m) => m.manager_name === 'TOTAL');

    if (!totalMetrics) {
      console.log('Nenhum dado agregado encontrado para o dia:', selectedDay);
      return null;
    }

    // Atualizar ou criar o registro em tb_finance_company
    const updateQuery = `
      UPDATE main_painel.tb_finance_company
      SET 
        total_revenue = $1,
        total_investment = $2,
        total_profit = $3,
        total_commissions = $4,
        roi_percentage = $5,
        updated_at = NOW()
      WHERE company_id = 1
        AND reference_month >= $6
        AND reference_month < $7
      RETURNING id, company_id, total_revenue, total_investment, total_profit, total_commissions, roi_percentage;
    `;

    let rows = await this.financeRepository.query(updateQuery, [
      totalMetrics.total_revenue || 0,
      totalMetrics.total_investment || 0,
      totalMetrics.total_profit || 0,
      totalMetrics.total_commission || 0,
      totalMetrics.roi_percentage || 0,
      monthStart,
      monthEnd,
    ]);

    // Se não atualizou nenhum registro, criar novo
    if (!rows || rows.length === 0 || rows[0].length === 0) {
      console.log(
        `[FINANCE-SERVICE] Nenhum registro encontrado, criando novo | dia=${selectedDay}`,
      );
      const insertQuery = `
        INSERT INTO main_painel.tb_finance_company 
        (company_id, total_revenue, total_investment, total_profit, total_commissions, roi_percentage, reference_month, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
        RETURNING id, company_id, total_revenue, total_investment, total_profit, total_commissions, roi_percentage;
      `;

      rows = await this.financeRepository.query(insertQuery, [
        1,
        totalMetrics.total_revenue || 0,
        totalMetrics.total_investment || 0,
        totalMetrics.total_profit || 0,
        totalMetrics.total_commission || 0,
        totalMetrics.roi_percentage || 0,
        monthStart,
      ]);

      if (!rows || rows.length === 0) {
        throw new HttpException(
          {
            message: 'Failed to create finance record',
          },
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }
      console.log(
        `[FINANCE-SERVICE] Registro criado com sucesso | dia=${selectedDay}`,
      );
    } else {
      console.log(
        `[FINANCE-SERVICE] Registro atualizado com sucesso | dia=${selectedDay}`,
      );
    }

    return {
      success: true,
      saved: rows[0],
      allMetrics: metrics,
    };
  }
}
