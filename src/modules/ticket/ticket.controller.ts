import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
  Headers,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/modules/auth/jwt/jwt-auth.guards';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import { TicketService } from './ticket.service';
import { AuthService } from '../auth/auth/auth.service';

@ApiTags('Ticket')
@Controller('ticket')
@UseGuards(JwtAuthGuard)
export class TicketController {
  constructor(
    private readonly ticketService: TicketService,
    private readonly authService: AuthService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Cria um ticket' })
  @ApiResponse({ status: 201, description: 'Ticket criado com sucesso' })
  async create(
    @Body() payload: CreateTicketDto,
    @Headers('authorization') token: string,
  ) {
    const { user } = await this.authService.decodeToken(token);
    return this.ticketService.create(payload, user.id.toString());
  }

  @Get('/list')
  @ApiOperation({ summary: 'Lista tickets' })
  @ApiResponse({ status: 200, description: 'Lista de tickets' })
  async findAll(@Headers('authorization') token: string) {
    const { user } = await this.authService.decodeToken(token);
    return await this.ticketService.findAll(user);
  }

  @Get('/list-types')
  @ApiOperation({ summary: 'Lista tickets' })
  @ApiResponse({ status: 200, description: 'Lista de tickets' })
  findTypes() {
    return this.ticketService.findTypes();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Busca ticket por id' })
  @ApiResponse({ status: 200, description: 'Ticket encontrado' })
  findOne(@Param('id', ParseIntPipe) id: string) {
    return this.ticketService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza um ticket' })
  @ApiResponse({ status: 200, description: 'Ticket atualizado' })
  update(@Param('id') id: string, @Body() payload: UpdateTicketDto) {
    return this.ticketService.update(id.toString(), payload);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remove um ticket' })
  @ApiResponse({ status: 200, description: 'Ticket removido' })
  remove(@Param('id') id: string) {
    return this.ticketService.remove(id);
  }
}
