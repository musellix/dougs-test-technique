import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { MovementsModule } from '../src/movements/movements.module';
import { MovementsService } from '../src/movements/movements.service';

interface TestMovementDto {
  id: number;
  date: string;
  label: string;
  amount: number;
}

interface TestValidateMovementsDto {
  movements: TestMovementDto[];
  balances: Array<{ date: string; balance: number }>;
}

describe('MovementsController (e2e)', () => {
  let app: INestApplication;
  let movementsService: MovementsService;

  // test data
  const validMovementsDto: TestValidateMovementsDto = {
    movements: [
      { id: 1, date: '2026-01-01', label: 'Paiement client', amount: 100 },
      { id: 2, date: '2026-01-02', label: 'Achat matériel', amount: -50 },
    ],
    balances: [
      { date: '2026-01-02', balance: 50 },
    ],
  };

  const invalidMovementsDto: TestValidateMovementsDto = {
    movements: [
      { id: 1, date: '2026-01-01', label: 'Paiement client', amount: 100 },
      { id: 2, date: '2026-01-01', label: 'Paiement client', amount: 100 }, // duplicate
    ],
    balances: [
      { date: '2026-01-01', balance: 100 },
    ],
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [MovementsModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ transform: true }));
    await app.init();

    movementsService = moduleFixture.get<MovementsService>(MovementsService);
  });

  afterAll(async () => {
    await app.close();
  });

  it('should validate movements successfully (HTTP 202)', () => {
    return request(app.getHttpServer())
      .post('/movements/validation')
      .send(validMovementsDto)
      .expect(202)
      .expect({ message: 'Accepted' });
  });

  it('should reject duplicated movements (HTTP 400)', () => {
    return request(app.getHttpServer())
      .post('/movements/validation')
      .send(invalidMovementsDto)
      .expect(400)
      .expect((res) => {
        expect(res.body.message).toBe('Validation failed');
        expect(res.body.reasons).toBeInstanceOf(Array);
        expect(res.body.reasons[0].type).toBe('duplicate');
      });
  });

});
