import { Type } from 'class-transformer';
import { ValidateNested } from 'class-validator';
import { MovementDto } from './movement.dto';
import { BalanceDto } from './balance.dto';

// used to verify that entries in 'POST /movements/validation' are correctly formatted

export class ValidateMovementsDto {

  @ValidateNested({ each: true })
  @Type(() => MovementDto)
  movements: MovementDto[];

  @ValidateNested({ each: true })
  @Type(() => BalanceDto)
  balances: BalanceDto[];
}
