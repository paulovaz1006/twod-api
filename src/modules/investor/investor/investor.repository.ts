import { Injectable } from '@nestjs/common';
import { Investor } from 'src/entities/investor.entity';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class InvestorRepository extends Repository<Investor> {
  constructor(private dataSource: DataSource) {
    super(Investor, dataSource.createEntityManager());
  }

  async findProfileInvestor(id: number) {
    return this.dataSource.query(
      `SELECT 
  json_build_object(
    'id', ti.id,
    'name', ti.name,
    'cpf', ti.cpf,
    'email', ti.email,
    'password', ti.password,
    'isActive', ti.is_active
  ) AS "user",

        json_build_object(
          'id_company', tc.id,
          'name', tc.name,
          'cnpj', tc.cnpj
        ) AS "company",
          json_build_object(
            'id_profile', tp.id,
            'name', tp.name
          ) AS "profile",
            json_build_object(
            'permissions', tp.permissions
          ) AS "permissions"
        FROM investor.tb_investor ti
        LEFT JOIN investor.tb_company tc 
            ON tc.investor_id = ti.id
        LEFT JOIN main_painel.tb_profile tp 
            ON tp.name = 'investor'
        where ti.id = $1;`,
      [id],
    );
  }

  async findInvestors() {
    return this.dataSource.query(
      `select json_agg(
              json_build_object(
                  'id', ti.id,
                  'name', ti.name,
                  'cpf', ti.cpf,
                  'email', ti.email,
                  'password', ti.password,
                  'isActive', ti.is_active,
                  'company', json_build_object(
                      'id_company', tc.id,
                      'name', tc.name,
                      'cnpj', tc.cnpj
                  ),
                  'investment', inv.investments
              )
          ) as "user"
          from investor.tb_investor ti
          left join investor.tb_company tc on tc.investor_id = ti.id
          left join (
              select 
                  td.investor_id,
                  json_agg(
                      json_build_object(
                          'id', td.id,
                          'value', td.value,
                          'monthly_return', td.monthly_return,
                          'created_at', td.date,
                          'round', tir.round
                      )
                  ) as investments
              from investor.tb_deposit td
              left join investor.tb_investment_round tir on tir.id = td.round_id
              group by td.investor_id
          ) inv on inv.investor_id = ti.id
          group by 
              ti.id, ti.name, ti.cpf, ti.email, ti.password, ti.is_active,
              tc.id, tc.name, tc.cnpj;
        `,
    );
  }
}
