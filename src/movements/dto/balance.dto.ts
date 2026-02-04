import { IsNumber, IsDate } from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class BalanceDto {

  @ApiProperty({ example: '2026-01-01', description: 'Date du solde' })
  @Transform(({ value }) => new Date(value), { toClassOnly: true })
  @IsDate()
  date: Date;

  @ApiProperty({ example: 100, description: 'Montant du solde' })
  @IsNumber()
  balance: number;
}
