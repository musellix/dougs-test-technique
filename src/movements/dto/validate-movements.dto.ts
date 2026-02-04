import { Type } from 'class-transformer';
import { ValidateNested } from 'class-validator';
import { MovementDto } from './movement.dto';
import { BalanceDto } from './balance.dto';
import { ApiProperty } from '@nestjs/swagger';

// used to verify that entries in 'POST /movements/validation' are correctly formatted

export class ValidateMovementsDto {

  @ApiProperty({
    type: [MovementDto],
    description: 'Liste des mouvements bancaires à valider',
    example: [
      { id: 1, date: '2026-01-01', label: 'Paiement client', amount: 100 },
      { id: 2, date: '2026-01-02', label: 'Achat matériel', amount: -50 },
    ],
  })
  @ValidateNested({ each: true })
  @Type(() => MovementDto)
  movements: MovementDto[];

  @ApiProperty({
    type: [BalanceDto],
    description: 'Liste des soldes à valider',
    example: [
      { date: '2026-01-02', balance: 50 },
    ],
  })
  @ValidateNested({ each: true })
  @Type(() => BalanceDto)
  balances: BalanceDto[];
}
