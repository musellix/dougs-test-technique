import { Test, TestingModule } from '@nestjs/testing';
import { MovementsController } from './movements.controller';
import { MovementsService } from './movements.service';
import { BadRequestException } from '@nestjs/common';

describe('MovementsController', () => {
  let controller: MovementsController;
  let service: MovementsService;

  const mockMovementsService = {
    validateMovements: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MovementsController],
      providers: [
        {
          provide: MovementsService,
          useValue: mockMovementsService,
        },
      ],
    }).compile();

    controller = module.get<MovementsController>(MovementsController);
    service = module.get<MovementsService>(MovementsService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should call service.validateMovements with correct data and return 202 on success', () => {
    mockMovementsService.validateMovements.mockReturnValue({
      isValid: true,
      reasons: undefined,
    });

    const testData = {
      movements: [
        { id: 1, date: new Date('2026-01-01'), label: 'Test', amount: 100 },
      ],
      balances: [
        { date: new Date('2026-01-01'), balance: 100 },
      ],
    };

    const result = controller.validate(testData);
    expect(mockMovementsService.validateMovements).toHaveBeenCalledWith(testData);
    expect(result).toEqual({ message: 'Accepted' });
  });

  it('should throw BadRequestException on validation failure', () => {
    mockMovementsService.validateMovements.mockReturnValue({
      isValid: false,
      reasons: [{ type: 'duplicate', details: {} }],
    });

    const testData = {
      movements: [
        { id: 1, date: new Date('2026-01-01'), label: 'Test', amount: 100 },
        { id: 2, date: new Date('2026-01-01'), label: 'Test', amount: 100 },
      ],
      balances: [
        { date: new Date('2026-01-01'), balance: 100 },
      ],
    };

    expect(() => controller.validate(testData)).toThrow(BadRequestException);
  });
});
