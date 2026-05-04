export type FinanceManagerProject = {
  id: string;
  name: string;
  thumbnailUrl: string;
};

export type FinanceManagerInfo = {
  avatarUrl: string;
  name: string;
  role: string;
};

export type FinanceManagerRow = {
  id: string;
  manager: FinanceManagerInfo;
  projects: FinanceManagerProject[];
  revenue: number;
  investment: number;
  profit: number;
  commission: number;
  roi: number;
  payoneer: string;
  status: string;
  hidden: boolean;
};

export type FinanceCompanyInfo = {
  id: string;
  company: {
    avatarUrl: string;
    name: string;
  };
  revenue: number;
  investment: number;
  profit: number;
  commissions: number;
  contingency: number;
  roi: number;
  revshare: number;
  hidden: boolean;
};

export type FinanceCompanyExpense = {
  id: string;
  category: string;
  title: string;
  description?: string | null;
  amount: number;
  status: string;
  referenceMonth?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type FinanceCompanyExpenseGroup = {
  category: string;
  items: FinanceCompanyExpense[];
};

export type FinanceGrossValues = {
  revenue: number;
  revshare: number;
  investment: number;
  fixedCosts: number;
  payrollCosts: number;
  extraCosts: number;
  contingency: number;
  andhy: number;
  commissionsPaid: number;
};

export type FinanceGoal = {
  id: string;
  companyName: string;
  roiPercentage: number;
  targetPercentage: number;
  targetCompleted: boolean;
  referenceMonth?: string | null;
  createdAt: string;
  updatedAt: string;
};
