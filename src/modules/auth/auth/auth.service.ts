import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthDTO } from './auth.dto';
import { AuthRepository } from './auth.repository';
import { TokenService } from '../jwt/token.service';
import * as jwt from 'jsonwebtoken';
import { InvestorRepository } from 'src/modules/investor/investor/investor.repository';
import { InfoUserRepository } from 'src/modules/user/infoUser.repository';
export type UserResponse = {
  user: {
    id: number | string;
    name: string | null;
    photo: string | null;
    whatsapp: string | null;
    cpf: string | null;
    email: string;
    isActive: boolean;
  };
  profile: {
    id: number;
    name: string;
  };
  company: {
    id: number | null;
    name: string | null;
    cnpj: string | null;
  };
  managerUser: {
    id: number;
    name: string | null;
    email: string;
  };
  permission: {
    modules: {
      manager: string[];
      reports: string[];
      tickets: string[];
      features: string[];
      campaigns: string[];
      dashboard: string[];
      compliance: string[];
      network_teams: string[];
      network_users: string[];
      tools_monitor: string[];
      tools_shorter: string[];
      projects_sites: string[];
      tools_creative: string[];
      profile_configs: string[];
      profile_profile: string[];
      finances_finance: string[];
      projects_plugins: string[];
      tools_elevenlabs: string[];
      network_register_user: string[];
      finances_operation_resume: string[];
      finances_investment_resume: string[];
    };
  };
};

@Injectable()
export class AuthService {
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly tokenService: TokenService,
    private readonly investorRepository: InvestorRepository,
    private readonly infoUserRepository: InfoUserRepository,
  ) {}

  async auth(payload: AuthDTO): Promise<AuthDTO> {
    const { login, password } = payload;
    const formatEmail = login?.toLowerCase().trim();
    if (!formatEmail || !password) {
      throw new UnauthorizedException('User or password incorrect');
    }
    let findUser;
    findUser = {
      type: 'user',
      response: await this.authRepository.findBy({ email: formatEmail }),
    };

    if (!findUser.response.length || !findUser.response[0].isActive) {
      findUser = {
        type: 'investor',
        response: await this.investorRepository.findBy({ email: formatEmail }),
      };

      if (!findUser.response.length || !findUser.response[0].is_active) {
        throw new UnauthorizedException('User or password incorrect');
      }
    }

    const userInfo = findUser.response[0];

    const isValid = await this.tokenService.comparePasswords(
      password,
      userInfo.password,
    );

    if (!isValid) throw new UnauthorizedException('User or password incorrect');

    if (findUser.type === 'user') {
      await this.authRepository.update(userInfo.id, {
        lastLoginAt: new Date(),
      });
    }

    const token = await this.tokenService.generateToken(
      userInfo.id,
      findUser.type,
    );

    return {
      id: userInfo.id,
      access_token: token,
      type: findUser.type,
    };
  }

  async decodeToken(token: string): Promise<UserResponse> {
    const decodedToken = jwt.decode(token.split(' ')[1]);

    return {
      user: decodedToken?.['user'],
      profile: decodedToken?.['profile'],
      company: decodedToken?.['company'],
      managerUser: decodedToken?.['managerUser'],
      permission: decodedToken?.['permission'],
    };
  }

  async findOrCreateGoogleUser(user: any) {
    const { email, picture } = user;

    const formatEmail = email?.toLowerCase().trim();
    if (!formatEmail) {
      throw new UnauthorizedException('User ');
    }

    let findUser;
    findUser = {
      type: 'user',
      response: await this.authRepository.findBy({ email: formatEmail }),
    };

    console.log('findUser:', findUser);

    if (!findUser.response.length || !findUser.response[0].isActive) {
      findUser = {
        type: 'investor',
        response: await this.investorRepository.findBy({ email: formatEmail }),
      };

      if (!findUser.response.length || !findUser.response[0].is_active) {
        throw new UnauthorizedException(
          'Google login not allowed: user does not exist.',
        );
      }
    } else {
      // User exists, update provider and photo
      const userInfo = findUser.response[0];
      const updatedProvider =
        userInfo.provider && !userInfo.provider.includes('google')
          ? `${userInfo.provider},google`
          : userInfo.provider || 'system,google';

      console.log('userInfo: ', userInfo);
      await this.authRepository.update(userInfo.id, {
        provider: updatedProvider,
        // id_profile: findUser[0].type,
      });
      // Update profile photo
      console.log('Updating profile photo for user ID:', userInfo);
      const infoUser = await this.infoUserRepository.findOne({
        where: { user: { id: userInfo.id } },
      });
      console.log(infoUser);
      if (infoUser) {
        console.log('Updating photo:', userInfo);
        await this.infoUserRepository.update(infoUser.id, {
          profilePhoto: picture,
        });
      }
    }

    const token = await this.tokenService.generateToken(
      findUser.response[0].id,
      findUser.type,
    );

    console.log({
      id: findUser.response[0].id,
      access_token: token,
      type: findUser.type,
    });
    return {
      id: findUser.response[0].id,
      access_token: token,
      profile: findUser.response[0].profile?.name || null,
      email: findUser.response[0].email,
      type: findUser.type,
    };
  }
}
