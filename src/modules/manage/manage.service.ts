import { Injectable } from '@nestjs/common';
import { ManageRepository } from './manage.repository';

@Injectable()
export class ManageService {
  constructor(private readonly manageRepository: ManageRepository) {}

  async listManagers(userId?: number) {
    const query = `
      WITH metrics AS (
        SELECT
          tu.id AS user_id,
          COALESCE(SUM(trcm.revenue), 0)    AS receita,
          COALESCE(SUM(trcm.investment), 0) AS investimento
        FROM main_painel.tb_user tu
        INNER JOIN main_painel.tb_sites ts
          ON ts.user_id @> to_jsonb(array[tu.id])
        LEFT JOIN main_painel.tb_reports_campagins_metrics trcm
          ON trcm.domain = ts.domain
        GROUP BY tu.id
      ),

      roi_monthly AS (
        SELECT
          tu.id AS user_id,
          date_trunc('month', trcm.created_at) AS month,
          ROUND(
            CASE
              WHEN SUM(trcm.investment) = 0 THEN 0
              ELSE
                ((SUM(trcm.revenue) - SUM(trcm.investment))
                 / SUM(trcm.investment)) * 100
            END::numeric,
            2
          ) AS roi
        FROM main_painel.tb_user tu
        INNER JOIN main_painel.tb_sites ts
          ON ts.user_id @> to_jsonb(array[tu.id])
        LEFT JOIN main_painel.tb_reports_campagins_metrics trcm
          ON trcm.domain = ts.domain
        GROUP BY
          tu.id,
          date_trunc('month', trcm.created_at)
      )

      SELECT
        tu.id                 AS "id",
        tiu.full_name         AS "nome",
        tp.name               AS "cargo",
        tu.email              AS "email",

        ROUND(m.receita::numeric, 2)       AS "receita",
        ROUND(m.investimento::numeric, 2)  AS "investimento",

        ROUND(
          (m.receita - m.investimento)::numeric,
          2
        ) AS "lucro",

        ROUND(
          CASE
            WHEN m.investimento = 0 THEN 0
            ELSE ((m.receita - m.investimento) / m.investimento) * 100
          END::numeric,
          2
        ) AS "roi",

        ROUND(
          CASE
            WHEN (m.receita - m.investimento) <= 0 THEN 0
            ELSE (m.receita - m.investimento) * (tpg.percent / 100)
          END::numeric,
          2
        ) AS "comissao",

        COALESCE(
          jsonb_agg(
            jsonb_build_object(
              'mes', to_char(rm.month, 'Mon'),
              'valor', rm.roi
            )
            ORDER BY rm.month
          ) FILTER (WHERE rm.month IS NOT NULL),
          '[]'::jsonb
        ) AS "roiData"

      FROM main_painel.tb_user tu
      INNER JOIN main_painel.tb_info_user tiu
        ON tu.id = tiu.user_id
      INNER JOIN main_painel.tb_profile tp
        ON tp.id = tu.id_profile
      INNER JOIN main_painel.tb_percent_gain tpg
        ON tpg.id_user = tu.id
      INNER JOIN metrics m
        ON m.user_id = tu.id
      LEFT JOIN roi_monthly rm
        ON rm.user_id = tu.id

      ${userId ? 'WHERE tu.id = $1' : ''}

      GROUP BY
        tu.id,
        tiu.full_name,
        tu.email,
        tp.name,
        tpg.percent,
        m.receita,
        m.investimento

      ORDER BY tiu.full_name;
    `;

    const params = userId ? [userId] : [];
    const result = await this.manageRepository.query(query, params);
    return result;
  }
}
