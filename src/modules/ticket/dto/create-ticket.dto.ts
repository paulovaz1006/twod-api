import { ApiProperty } from '@nestjs/swagger';

export class CreateTicketDto {
  @ApiProperty({ example: 'Erro no painel' })
  title: string;

  @ApiProperty({ example: 'O grafico de receita nao carrega', required: false })
  description?: string;

  @ApiProperty({ example: 'open', required: false })
  statusId?: string;

  @ApiProperty({ example: 'bug', required: false })
  typeId?: string;
}
