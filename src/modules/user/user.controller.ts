import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { UserService } from './user.service';
import { UserDTO } from './user.dto';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CreateInfoUserDto } from './dto/create-info-user.dto';
import { UpdateUserPayloadDto } from './dto/update-user-payload.dto';
import { JwtAuthGuard } from 'src/modules/auth/jwt/jwt-auth.guards';
import { AuthService } from '../auth/auth/auth.service';
import * as jwt from 'jsonwebtoken';

interface PayloadCreate {
  user: UserDTO;
  infoUser: CreateInfoUserDto;
}

@ApiTags('User')
@Controller('/user')
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly authService: AuthService,
  ) {}

  @Post()
  @HttpCode(201)
  @ApiBody({ type: UserDTO })
  @ApiResponse({
    status: 201,
    description: 'Usuário criado com sucesso',
    type: UserDTO,
  })
  @ApiResponse({ status: 400, description: 'Dados inválidos' })
  @ApiResponse({ status: 409, description: 'Usuário já existe' })
  async create(
    @Headers('authorization') authHeader: string,
    @Param('token') paramToken: string,
    @Query('token') queryToken: string,
    @Body() payload: PayloadCreate,
  ) {
    const token = authHeader || paramToken || queryToken;
    const decodedToken: any = jwt.decode(token);
    const user = payload.user;
    const infoUser = payload.infoUser;

    if (!user.profileName) {
      user.profileName = decodedToken?.profile?.profile || 'user';
    }

    user.isActive = decodedToken?.profile?.isActive || false;
    user.email = user.email.toLowerCase().trim();
    user.idManagerUser = decodedToken?.userManager.id;
    await this.userService.create(user, infoUser);
  }

  @Get('/list')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Lista todos os usuários' })
  @ApiResponse({ status: 200, description: 'Lista de usuários' })
  async listUser(@Headers('authorization') authHeader: string) {
    await this.authService.decodeToken(authHeader);
    return await this.userService.listUsers(authHeader);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Busca usuário por ID' })
  @ApiResponse({ status: 200, description: 'Usuário encontrado' })
  @ApiResponse({ status: 404, description: 'Usuário não encontrado' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return await this.userService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Atualiza um usuário' })
  @ApiResponse({ status: 200, description: 'Usuário atualizado com sucesso' })
  @ApiResponse({ status: 404, description: 'Usuário não encontrado' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() payload: UpdateUserPayloadDto,
  ) {
    return await this.userService.update(
      id,
      payload.user ?? {},
      payload.infoUser,
    );
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Remove um usuário (soft delete)' })
  @ApiResponse({ status: 200, description: 'Usuário removido com sucesso' })
  @ApiResponse({ status: 404, description: 'Usuário não encontrado' })
  async remove(@Param('id', ParseIntPipe) id: number) {
    return await this.userService.remove(id);
  }
}
