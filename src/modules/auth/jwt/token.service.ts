import { Injectable, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { ProfileRepository } from 'src/modules/profile/profile.repository';
import { InvestorRepository } from 'src/modules/investor/investor/investor.repository';

@Injectable()
export class TokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly profileRepository: ProfileRepository,
    private readonly investorRepository: InvestorRepository,
  ) {}

  private readonly saltRounds = 10;

  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, this.saltRounds);
  }

  async comparePasswords(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  async generateToken(userId: number, type: string): Promise<string> {
    let infosUser;
    let payload;
    if (type === 'investor') {
      infosUser = await this.investorRepository.findProfileInvestor(
        Number(userId),
      );

      payload = {
        user: infosUser[0].user,
        profile: {
          id: 12312312,
          name: 'investor',
        },
        company: infosUser[0].company,
        permission:
          '{"modules": {"finances": ["create", "read", "update", "write"], "dashboard": ["create", "read", "update", "write"], "finances_extract": ["create", "read", "update", "write"], "finances_withdraw": ["create", "read", "update", "write"], "dashboard_investor": ["create", "read", "update", "write"]}}',
      };
    } else {
      infosUser = await this.profileRepository.findProfileUser(Number(userId));
      payload = {
        user: infosUser[0].user,
        profile: infosUser[0].profile,
        company: infosUser[0].company,
        managerUser: infosUser[0].managerUser,
        permission: infosUser[0].permissions,
      };
    }

    return await this.jwtService.signAsync(payload, {
      expiresIn: '7d', // ⬅️ Tempo do token aqui
    });
  }

  async getInfoToken(token: string) {
    try {
      const infoToken = await this.jwtService.verifyAsync(token);
      return infoToken;
    } catch (error) {
      throw new UnauthorizedException('Token inválido ou expirado');
    }
  }
}
