import { IsNumber, IsDate } from 'class-validator';
import { Transform } from 'class-transformer';

export class BalanceDto {
  @Transform(({ value }) => new Date(value), { toClassOnly: true })
  @IsDate()
  date: Date;

  @IsNumber()
  balance: number;
}
