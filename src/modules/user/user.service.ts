import { Injectable, NotFoundException } from '@nestjs/common';
import { UserRepository } from './user.repository';
import { InfoUserRepository } from './infoUser.repository';
import { UserDTO } from './user.dto';
import { ProfileRepository } from '../profile/profile.repository';
import { ProfileDTO } from '../profile/profile.dto';
import { CreateInfoUserDto } from './dto/create-info-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UpdateInfoUserDto } from './dto/update-info-user.dto';
import { DataSource, IsNull } from 'typeorm';
import { InfoUser } from 'src/entities/info-user.entity';
import { User } from 'src/entities/user.entity';
import { PercentGain } from 'src/entities/percent-gain.entity';
import * as jwt from 'jsonwebtoken';
import { TokenService } from '../auth/jwt/token.service';
import { Sites } from 'src/entities/sites.entity';
import { SitesRepository } from '../sites/sites.repository';

@Injectable()
export class UserService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly infoUserRepository: InfoUserRepository,
    private readonly sitesRepository: SitesRepository,
    private readonly profileRepository: ProfileRepository,
    private readonly tokenService: TokenService,
    private readonly dataSource: DataSource,
  ) {}

  async getProfile(profileName: string): Promise<ProfileDTO['profile_id']> {
    const profile = await this.profileRepository.findOne({
      where: { name: profileName },
    });

    if (!profile) {
      throw new Error(`Profile with name ${profileName} not found`);
    }

    return Number(profile.id);
  }

  async formatUser(user: UserDTO): Promise<UserDTO> {
    const userProfile = user['profileName'] || 'user';
    if (userProfile) {
      const profileId = await this.getProfile(userProfile);
      user.id_profile = Number(profileId);
    }

    const hashedPassword = await this.tokenService.hashPassword(
      user['password'],
    );

    user.password = hashedPassword;
    user.isActive = true;

    delete user.profileName;

    return user;
  }

  async create(user: UserDTO, infoUser: CreateInfoUserDto): Promise<void> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const userExist = await queryRunner.manager.find(User, {
        where: { email: user.email },
      });
      // const siteExist = await queryRunner.manager.find(Sites, {
      //   where: { site: infoUser.site },
      // });
      // const userInfoExist = infoUser.cpf
      //   ? await queryRunner.manager.find(InfoUser, {
      //       where: { cpf: infoUser.cpf },
      //     })
      //   : [];

      // if (userExist.length > 0 || userInfoExist.length > 0) {
      //   throw new Error('User already exist');
      // }

      const userToSave = await this.formatUser(user);
      const createUser = await queryRunner.manager.save(User, userToSave);
      const infoUserEntity: InfoUser = queryRunner.manager.create(
        InfoUser,
        infoUser,
      );
      infoUserEntity.user = createUser;
      infoUserEntity.id = createUser.id;

      for (const element of infoUser.site) {
        await this.sitesRepository
          .createQueryBuilder()
          .update(Sites)
          .set({
            user_id: () =>
              `COALESCE(user_id, '[]'::jsonb) || to_jsonb(${createUser.id})`,
          })
          .where('id = :id', { id: element })
          .execute();
      }

      await queryRunner.manager.save(InfoUser, infoUserEntity);

      const percentGainEntity = queryRunner.manager.create(PercentGain, {
        idUser: createUser.id,
        percent: infoUser.percent,
      });
      await queryRunner.manager.save(PercentGain, percentGainEntity);

      await queryRunner.commitTransaction();
    } catch (err) {
      console.log(err);
      await queryRunner.rollbackTransaction();
      // Return HTTP 500 error for any failure
      throw new Error('Internal Server Error');
    } finally {
      await queryRunner.release();
    }
  }

  async listUsers(token: string) {
    const tokenStr = token?.startsWith('Bearer ') ? token.split(' ')[1] : token;
    const decodedToken: any = jwt.decode(tokenStr);
    const idUserManager = decodedToken?.managerUser?.id;
    const userProfile = decodedToken?.profile?.name;
    let query = `SELECT 
        tu.id AS "userId",
        tu.email AS "userEmail",
        tiu.whatsapp_number AS "userWhatsapp",
        tiu.profile_photo AS "profilePhoto",
        tiu.full_name AS "fullName",
        COALESCE(TRIM(BOTH ', ' FROM CONCAT_WS(', ', tiu.address, tiu.complement, tiu.city, tiu.state)), '') AS "address",
        CASE
          WHEN tu.deleted_at IS NOT NULL THEN 'Pendente'
          WHEN tu.is_active = FALSE THEN 'Inativo'
          WHEN tu.is_active = TRUE THEN 'Ativo'
          ELSE 'Pendente'
        END AS "status",
        tp.name AS "profileName",
        tu.last_login_at AS "lastLogin"
      FROM main_painel.tb_user tu
      LEFT JOIN main_painel.tb_info_user tiu ON tiu.user_id = tu.id
      LEFT JOIN main_painel.tb_profile tp ON tp.id = tu.id_profile`;

    query += ` WHERE tu.deleted_at IS NULL`;
    let params: unknown[] | undefined;
    if (userProfile !== 'admin') {
      query += ` AND tu.id_manager_user = $1`;
      params = [idUserManager];
    }

    const users = await this.userRepository.query(query, params);

    return users;
  }

  async getAdmin() {
    const query = `
      SELECT * FROM main_painel.tb_meta_token tmt
      INNER JOIN main_painel.tb_user tu ON tmt.id_user = tu.id;
    `;
    const result = await this.userRepository.query(query);
    return result;
  }

  async listAllUsers() {
    const users = await this.userRepository.find();
    return users;
  }

  async getUsersWithMetaToken() {
    const query = `
      select * from main_painel.tb_user tu
      inner join main_painel.tb_meta_token tmt on tmt.id_user = tu.id
    `;
    const result = await this.userRepository.query(query);
    return result;
  }

  async findOne(id: number) {
    const query = `
      SELECT 
        tu.id AS "userId",
        tu.email AS "userEmail",
        tiu.whatsapp_number AS "userWhatsapp",
        tiu.profile_photo AS "profilePhoto",
        tiu.full_name AS "fullName",
        COALESCE(TRIM(BOTH ', ' FROM CONCAT_WS(', ', tiu.address, tiu.complement, tiu.city, tiu.state)), '') AS "address",
        CASE
          WHEN tu.deleted_at IS NOT NULL THEN 'Pendente'
          WHEN tu.is_active = FALSE THEN 'Inativo'
          WHEN tu.is_active = TRUE THEN 'Ativo'
          ELSE 'Pendente'
        END AS "status",
        tp.name AS "profileName",
        tu.last_login_at AS "lastLogin"
      FROM main_painel.tb_user tu
      LEFT JOIN main_painel.tb_info_user tiu ON tiu.user_id = tu.id
      LEFT JOIN main_painel.tb_profile tp ON tp.id = tu.id_profile
      WHERE tu.id = $1 AND tu.deleted_at IS NULL
    `;
    const rows = await this.userRepository.query(query, [id]);
    if (!rows || rows.length === 0) {
      throw new NotFoundException('Usuário não encontrado');
    }
    return rows[0];
  }

  async update(
    id: number,
    userDto: UpdateUserDto,
    infoUserDto?: UpdateInfoUserDto,
  ) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const user = await queryRunner.manager.findOne(User, {
        where: { id, deletedAt: IsNull() },
      });
      if (!user) {
        throw new NotFoundException('Usuário não encontrado');
      }

      if (userDto.password) {
        userDto.password = await this.tokenService.hashPassword(
          userDto.password,
        );
      }
      if (Object.keys(userDto).length > 0) {
        await queryRunner.manager.update(User, id, userDto);
      }

      if (infoUserDto && Object.keys(infoUserDto).length > 0) {
        const infoUser = await queryRunner.manager.findOne(InfoUser, {
          where: { user: { id } },
        });
        if (infoUser) {
          await queryRunner.manager.update(InfoUser, infoUser.id, infoUserDto);
        }
      }

      await queryRunner.commitTransaction();
      return this.findOne(id);
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async remove(id: number) {
    const user = await this.userRepository.findOne({
      where: { id, deletedAt: IsNull() },
    });
    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }
    await this.userRepository.update(id, { deletedAt: new Date() });
    return { deleted: true };
  }

  async listManagers() {
    const result = await this.userRepository.find({
      where: { id_profile: 2 },
    });
    return result;
  }
}
