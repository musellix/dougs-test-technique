import { IsNumber, IsString, IsDate } from 'class-validator';
import { Transform } from 'class-transformer';

export class MovementDto {

  @IsNumber()
  id: number;

  @Transform(({ value }) => new Date(value), { toClassOnly: true })
  @IsDate()
  date: Date;

  @IsString()
  label: string;

  @IsNumber()
  amount: number;

}
