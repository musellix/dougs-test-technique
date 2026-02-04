import { IsNumber, IsString, IsDate } from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class MovementDto {

  @ApiProperty({ example: 1, description: 'Identifiant unique du mouvement' })
  @IsNumber()
  id: number;

  @ApiProperty({ example: '2026-01-01', description: 'Date du mouvement' })
  @Transform(({ value }) => new Date(value), { toClassOnly: true })
  @IsDate()
  date: Date;

  @ApiProperty({ example: 'Paiement client', description: 'Libellé du mouvement' })
  @IsString()
  label: string;

  @ApiProperty({ example: 100, description: 'Montant du mouvement' })
  @IsNumber()
  amount: number;

}
