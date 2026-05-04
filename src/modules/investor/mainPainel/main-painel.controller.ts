import { Controller, Get, Headers } from '@nestjs/common';
import { MainPainelService } from './main-painel.service';
import { AuthService } from 'src/modules/auth/auth/auth.service';

@Controller('investor')
export class MainPainelController {
  constructor(
    private readonly mainPainelService: MainPainelService,
    private readonly authService: AuthService,
  ) {}
  @Get('/main-infos')
  async findAll(@Headers('authorization') token: string) {
    const { user } = await this.authService.decodeToken(token);
    return this.mainPainelService.listMainInfos(user.id);
  }

  @Get('/result-month')
  async resultMonth(@Headers('authorization') token: string) {
    const { user } = await this.authService.decodeToken(token);
    return this.mainPainelService.getMonthlyReport(user.id);
  }

  @Get('/patrimonial')
  async patrimonial(@Headers('authorization') token: string) {
    const { user } = await this.authService.decodeToken(token);
    return this.mainPainelService.getPatrimonyEvolution(user.id);
  }

  @Get('/profiability-month')
  async profitabilityMonthly(@Headers('authorization') token: string) {
    const { user } = await this.authService.decodeToken(token);

    return this.mainPainelService.getProfiabilityMonthly(user.id);
  }

  @Get('/accumulated-assets')
  async accumulated(@Headers('authorization') token: string) {
    const { user } = await this.authService.decodeToken(token);

    return this.mainPainelService.getAccumulatedAssets(user.id);
  }
}
