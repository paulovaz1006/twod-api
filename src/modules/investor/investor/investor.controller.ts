import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Headers,
} from '@nestjs/common';
import { InvestorService } from './investor.service';
import { CreateInvestorDto } from '../dto/create-investor.dto';
import { UpdateInvestorDto } from '../dto/update-investor.dto';
import { AuthService } from 'src/modules/auth/auth/auth.service';

@Controller('investor')
export class InvestorController {
  constructor(
    private readonly investorService: InvestorService,
    private readonly authService: AuthService,
  ) {}

  @Post('create')
  create(@Body() createInvestorDto: CreateInvestorDto) {
    return this.investorService.create(createInvestorDto);
  }

  @Get('/list-investor')
  async find() {
    return this.investorService.listInvestors();
  }

  @Get('/profile')
  async findOne(@Headers('authorization') token: string) {
    const { user } = await this.authService.decodeToken(token);
    return this.investorService.findOne(user.id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateInvestorDto: UpdateInvestorDto,
  ) {
    return this.investorService.update(+id, updateInvestorDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.investorService.remove(+id);
  }
}
