import { Body, Controller, Post, BadRequestException, HttpStatus, HttpCode } from '@nestjs/common';
import { MovementsService } from './movements.service';
import { ValidateMovementsDto } from './dto/validate-movements.dto';

interface SuccessResponse {
  message: string;
}

@Controller('movements')
export class MovementsController {

    constructor(private readonly movementsService: MovementsService) {}

    @Post('validation')
    @HttpCode(HttpStatus.ACCEPTED) 
    validate(@Body() data: ValidateMovementsDto): SuccessResponse {
        const result = this.movementsService.validateMovements(data);

        if (!result.isValid) {
            throw new BadRequestException({ message: 'Validation failed', reasons: result.reasons });
        }
        return { message: 'Accepted' };
    }

}
