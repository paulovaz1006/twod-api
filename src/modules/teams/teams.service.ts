import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { TeamsRepository } from './teams.repository';
import { UserRepository } from '../user/user.repository';
import { SitesRepository } from '../sites/sites.repository';
import { CreateTeamDto } from './dto/create-team.dto';
import { UpdateTeamDto } from './dto/update-team.dto';
import { Team } from 'src/entities/team.entity';
import { User } from 'src/entities/user.entity';
import { Sites } from 'src/entities/sites.entity';
import { In } from 'typeorm';

export type TeamContext = {
  userId: number;
  profileName: string;
};

@Injectable()
export class TeamsService {
  constructor(
    private readonly teamsRepository: TeamsRepository,
    private readonly userRepository: UserRepository,
    private readonly sitesRepository: SitesRepository,
  ) {}

  private isAdmin(profileName: string): boolean {
    return profileName === 'admin';
  }

  private async canAccessTeam(
    team: Team,
    ctx: TeamContext,
  ): Promise<boolean> {
    if (this.isAdmin(ctx.profileName)) return true;
    if (team.idManagerUser === ctx.userId) return true;
    const memberIds = team.members?.map((m) => m.id) ?? [];
    return memberIds.includes(ctx.userId);
  }

  private async canManageTeam(
    team: Team,
    ctx: TeamContext,
  ): Promise<boolean> {
    if (this.isAdmin(ctx.profileName)) return true;
    return team.idManagerUser === ctx.userId;
  }

  async create(dto: CreateTeamDto, ctx: TeamContext): Promise<Team> {
    if (!this.isAdmin(ctx.profileName) && dto.idManagerUser !== ctx.userId) {
      throw new ForbiddenException(
        'Apenas admin pode criar equipes para outros gerentes',
      );
    }

    const manager = await this.userRepository.findOne({
      where: { id: dto.idManagerUser },
    });
    if (!manager) {
      throw new NotFoundException('Gerente não encontrado');
    }

    let members: User[] = [];
    if (dto.memberIds?.length) {
      members = await this.userRepository.find({
        where: { id: In(dto.memberIds) },
      });
    }

    let sites: Sites[] = [];
    if (dto.siteIds?.length) {
      sites = await this.sitesRepository.find({
        where: { id: In(dto.siteIds) },
      });
    }

    const team = this.teamsRepository.create({
      name: dto.name,
      description: dto.description,
      tags: dto.tags ?? [],
      idManagerUser: dto.idManagerUser,
      isActive: true,
    });
    team.manager = manager;
    team.members = members;
    team.sites = sites;

    return this.teamsRepository.save(team);
  }

  async findAll(ctx: TeamContext) {
    if (this.isAdmin(ctx.profileName)) {
      return this.teamsRepository.findAllEnrichedForAdmin();
    }

    return this.teamsRepository.findAllEnrichedForManagerOrMember(ctx.userId);
  }

  async findOne(id: number, ctx: TeamContext): Promise<Team> {
    const team = await this.teamsRepository.findByIdWithRelations(id);
    if (!team) {
      throw new NotFoundException('Equipe não encontrada');
    }

    const canAccess = await this.canAccessTeam(team, ctx);
    if (!canAccess) {
      throw new ForbiddenException('Sem permissão para visualizar esta equipe');
    }

    return team;
  }

  async update(id: number, dto: UpdateTeamDto, ctx: TeamContext): Promise<Team> {
    const team = await this.teamsRepository.findByIdWithRelations(id);
    if (!team) {
      throw new NotFoundException('Equipe não encontrada');
    }

    const canManage = await this.canManageTeam(team, ctx);
    if (!canManage) {
      throw new ForbiddenException('Sem permissão para editar esta equipe');
    }

    if (dto.idManagerUser != null) {
      const manager = await this.userRepository.findOne({
        where: { id: dto.idManagerUser },
      });
      if (!manager) {
        throw new NotFoundException('Gerente não encontrado');
      }
      team.manager = manager;
      team.idManagerUser = dto.idManagerUser;
    }

    if (dto.name != null) team.name = dto.name;
    if (dto.description !== undefined) team.description = dto.description;
    if (dto.tags !== undefined) team.tags = dto.tags;

    if (dto.memberIds !== undefined) {
      const members =
        dto.memberIds.length > 0
          ? await this.userRepository.find({
              where: { id: In(dto.memberIds) },
            })
          : [];
      team.members = members;
    }

    if (dto.siteIds !== undefined) {
      const sites =
        dto.siteIds.length > 0
          ? await this.sitesRepository.find({
              where: { id: In(dto.siteIds) },
            })
          : [];
      team.sites = sites;
    }

    return this.teamsRepository.save(team);
  }

  async remove(id: number, ctx: TeamContext): Promise<void> {
    const team = await this.teamsRepository.findByIdWithRelations(id);
    if (!team) {
      throw new NotFoundException('Equipe não encontrada');
    }

    const canManage = await this.canManageTeam(team, ctx);
    if (!canManage) {
      throw new ForbiddenException('Sem permissão para excluir esta equipe');
    }

    team.deletedAt = new Date();
    await this.teamsRepository.save(team);
  }
}
