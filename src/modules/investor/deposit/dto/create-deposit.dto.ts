import { IsNotEmpty, IsNumber, IsPositive } from 'class-validator';

export class CreateDepositDto {
  @IsNotEmpty({ message: 'O rendimento mensal é obrigatório' })
  @IsNumber({}, { message: 'O rendimento mensal deve ser um número' })
  @IsPositive({ message: 'O rendimento mensal deve ser positivo' })
  monthlyReturn: number;

  @IsNotEmpty({ message: 'O investimento é obrigatório' })
  @IsNumber({}, { message: 'O investimento deve ser um número' })
  @IsPositive({ message: 'O investimento deve ser positivo' })
  value: number;

  @IsNotEmpty({ message: 'A rodada de investimento é obrigatória' })
  @IsNumber({}, { message: 'A rodada de investimento deve ser um número' })
  round_id: number;

  @IsNotEmpty({ message: 'O status do investimento é obrigatório' })
  @IsNumber({}, { message: 'O status do investimento deve ser um número' })
  status_id: number;
}
