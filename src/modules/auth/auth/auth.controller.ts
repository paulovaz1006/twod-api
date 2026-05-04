import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  UseGuards,
  Res,
  Req,
  Query,
} from '@nestjs/common';
import { AuthDTO } from './auth.dto';
import { AuthService } from './auth.service';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { JwtAuthGuard } from '../jwt/jwt-auth.guards';
import { AuthGuard } from '@nestjs/passport';
import { Response } from 'express';
import { EnviromentsService } from 'src/modules/enviroments/enviroments.service';

@ApiTags('Auth')
@Controller()
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly enviromentsService: EnviromentsService,
  ) {}

  @Post('/login')
  @HttpCode(200)
  @ApiOperation({ summary: 'Realizar login do usuário' })
  @ApiBody({ type: AuthDTO })
  @ApiResponse({
    status: 200,
    description: 'Login realizado com sucesso. Retorna o JWT.',
    type: AuthDTO,
  })
  @ApiResponse({ status: 401, description: 'Credenciais inválidas' })
  async login(@Body() payload: AuthDTO): Promise<AuthDTO> {
    return await this.authService.auth(payload);
  }

  @Get('/check-token')
  @HttpCode(200)
  @UseGuards(JwtAuthGuard)
  checkToken() {
    return { message: 'Access allowed' };
  }
  @Get('auth/google/success')
  @HttpCode(200)
  @UseGuards(JwtAuthGuard)
  successGoogle(@Query('token') token: string) {
    return { message: 'Access allowed', token };
  }

  @Get('auth/google')
  @UseGuards(AuthGuard('google'))
  async googleAuth() {}

  @Get('auth/google/callback')
  @UseGuards(AuthGuard('google'))
  async googleAuthRedirect(@Req() req, @Res() res: Response) {
    const user = await this.authService.findOrCreateGoogleUser(req.user);
    const queryParams = `token=${user.access_token}&id=${user.id}&type=${user.type}&profile=${user.profile}&email=${user.email}`;
    return res.redirect(
      `${this.enviromentsService.getApiEnv().frontBaseUrl}?${queryParams}`,
    );
  }
}
