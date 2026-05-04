import { Injectable } from '@nestjs/common';
import { Profile } from 'src/entities/profile.entity';
import { User } from 'src/entities/user.entity';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class ProfileRepository extends Repository<Profile> {
  constructor(private dataSource: DataSource) {
    super(Profile, dataSource.createEntityManager());
  }

  async findProfileUser(id: number) {
    return this.dataSource.query(
      `SELECT 
        json_build_object(
          'id', tu.id,
          'name', tiu.full_name,
          'photo', tiu.profile_photo,
          'joinDate', tu.created_at,
          'whatsapp', tiu.whatsapp_number,
          'cpf', tiu.cpf,
          'email', tu.email,
          'password', tu.password,
          'isActive', tu.is_active
        ) AS "user",
        json_build_object(
          'bankType', tiu.bank_type,
          'bankName', tiu.bank_name,
          'bankCode', tiu.bank_code,
          'branch', tiu.branch,
          'accountNumber', tiu.account_number,
          'accountDigit', tiu.account_check_digit,
          'pix', tiu.pix_key
        ) AS "bank",
        json_build_object(
          'city', tiu.city,
          'state', tiu.state,
          'address', tiu.address,
          'complement', tiu.complement
        ) AS "address",
        json_build_object(
          'id', tp.id,
          'name', tp.name
        ) AS "profile",
        json_build_object(
          'id', tc.id,
          'name', tc.name,
          'cnpj', tc.cnpj
        ) AS "company",
        tp.permissions AS "permissions",
        (
          SELECT row_to_json(manager)
          FROM (
            SELECT 
              tu2.id AS "id",
              tiu2.full_name AS "name",
              tu2.email AS "email"
            FROM main_painel.tb_user tu2
            LEFT JOIN main_painel.tb_info_user tiu2 ON tiu2.user_id = tu2.id
            WHERE tu2.id = tu.id_manager_user
          ) AS manager
        ) AS "managerUser"
      FROM main_painel.tb_user tu
      LEFT JOIN main_painel.tb_info_user tiu ON tiu.user_id = tu.id
      LEFT JOIN main_painel.tb_company tc ON tc.id = tu.id_company 
      LEFT JOIN main_painel.tb_profile tp ON tp.id = tu.id_profile
      WHERE tu.id = $1;`,
      [id]
    );
  }
}
