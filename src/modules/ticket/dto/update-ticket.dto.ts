import { ApiProperty } from '@nestjs/swagger';

export class UpdateTicketDto {
  @ApiProperty({ example: 'Erro no painel', required: false })
  title?: string;

  @ApiProperty({ example: 'O grafico de receita nao carrega', required: false })
  description?: string;

  @ApiProperty({ example: 'in_progress', required: false })
  statusId?: string;

  @ApiProperty({ example: 'feature', required: false })
  typeId?: string;
}
