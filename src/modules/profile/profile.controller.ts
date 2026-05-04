import { Controller, Get, Param } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiOkResponse,
  ApiNotFoundResponse,
} from '@nestjs/swagger';
import { ProfileService } from './profile.service';
import { ProfileDTO } from './profile.dto';

@ApiTags('profile')
@Controller('profile')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get('/:idUser')
  @ApiOperation({ summary: 'Buscar perfil do usuário pelo ID' })
  @ApiParam({ name: 'idUser', type: String, description: 'ID do usuário' })
  @ApiOkResponse({
    description: 'Perfil encontrado com sucesso',
    type: ProfileDTO,
    isArray: true,
  })
  @ApiNotFoundResponse({ description: 'Usuário não encontrado' })
  async get(@Param('idUser') idUser: string) {
    const result = await this.profileService.getUser(idUser);
    return result;
  }
}
