import { Test, TestingModule } from '@nestjs/testing';
import { MovementsService } from './movements.service';

describe('MovementsService', () => {
  let service: MovementsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [MovementsService],
    }).compile();

    service = module.get<MovementsService>(MovementsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findDuplicates', () => {
    it('should detect duplicates', () => {
      const movements = [
        { id: 1, date: new Date('2026-01-01'), label: 'Test', amount: 100 },
        { id: 2, date: new Date('2026-01-01'), label: 'Test', amount: 100 },
      ];
      const result = service.validateMovements({ movements, balances: [] });
      expect(result.isValid).toBe(false);
      expect(result.reasons[0].type).toBe('duplicate');
    });

    it('should return undefined if no duplicates', () => {
      const movements = [
        { id: 1, date: new Date('2026-01-01'), label: 'Test 1', amount: 100 },
        { id: 2, date: new Date('2026-01-02'), label: 'Test 2', amount: 200 },
      ];
      const result = service['findDuplicatedMovements'](movements);
      expect(result).toBeUndefined();
    });
  });

  describe('validateBalances', () => {
    it('should return undefined if balances are correct', () => {
      const movements = [
        { id: 1, date: new Date('2026-01-01'), label: 'Test 1', amount: 100 },
        { id: 2, date: new Date('2026-01-02'), label: 'Test 2', amount: -50 },
      ];
      const balances = [
        { date: new Date('2026-01-02'), balance: 50 },
      ];
      const result = service['validateBalances'](movements, balances);
      expect(result).toBeUndefined();
    });

    it('should detect incorrect balances', () => {
      const movements = [
        { id: 1, date: new Date('2026-01-01'), label: 'Test 1', amount: 100 },
        { id: 2, date: new Date('2026-01-02'), label: 'Test 2', amount: -30 },
      ];
      const balances = [
        { date: new Date('2026-01-02'), balance: 50 },
      ];
      const result = service['validateBalances'](movements, balances);
      expect(result).toBeDefined();
      expect(result[0].type).toBe('missing');
      expect(result[0].details.expectedBalance).toBe(50);
      expect(result[0].details.calculatedBalance).toBe(70);
    });
  });

  describe('validateMovements', () => {
    it('should return isValid=true if no duplicates and balances are correct', () => {
      const movements = [
        { id: 1, date: new Date('2026-01-01'), label: 'Test 1', amount: 100 },
        { id: 2, date: new Date('2026-01-02'), label: 'Test 2', amount: -50 },
      ];
      const balances = [
        { date: new Date('2026-01-02'), balance: 50 },
      ];
      const result = service.validateMovements({ movements, balances });
      expect(result.isValid).toBe(true);
      expect(result.reasons).toBeUndefined();
    });

    it('should detect duplicates even if balances are correct', () => {
      const movements = [
        { id: 1, date: new Date('2026-01-01'), label: 'Test', amount: 100 },
        { id: 2, date: new Date('2026-01-01'), label: 'Test', amount: 100 }, // duplicate
        { id: 3, date: new Date('2026-01-02'), label: 'Test 3', amount: -50 },
      ];
      const balances = [
        { date: new Date('2026-01-02'), balance: 50 },
      ];

      const result = service.validateMovements({ movements, balances });
      expect(result.isValid).toBe(false);
      expect(result.reasons).toHaveLength(1);
      expect(result.reasons[0].type).toBe('duplicate');
    });

    it('should detect only incorrect balances (no duplicates)', () => {
      const movements = [
        { id: 1, date: new Date('2026-01-01'), label: 'Test 1', amount: 100 },
        { id: 2, date: new Date('2026-01-02'), label: 'Test 2', amount: -30 },
      ];
      const balances = [
        { date: new Date('2026-01-02'), balance: 50 },
      ];

      const result = service.validateMovements({ movements, balances });
      expect(result.isValid).toBe(false);
      expect(result.reasons).toHaveLength(1);
      expect(result.reasons[0].type).toBe('missing');
      expect(result.reasons[0].details).toEqual({
        date: balances[0].date,
        expectedBalance: 50,
        calculatedBalance: 70,
        missingAmount: -20,
      });
    });

    it('should detect duplicates and incorrect balances in the same validation', () => {
      const movements = [
        { id: 1, date: new Date('2026-01-01'), label: 'Test', amount: 100 },
        { id: 2, date: new Date('2026-01-01'), label: 'Test', amount: 100 }, // duplicate
        { id: 3, date: new Date('2026-01-02'), label: 'Test 3', amount: -50 },
      ];
      const balances = [
        { date: new Date('2026-01-02'), balance: 100 }, // incorrect balance (should be 50 without the duplicate)
      ];

      const result = service.validateMovements({ movements, balances });
      expect(result.isValid).toBe(false);
      expect(result.reasons).toHaveLength(2);

      // checks for duplicates
      const duplicateReason = result.reasons.find(reason => reason.type === 'duplicate');
      expect(duplicateReason).toBeDefined();
      expect(duplicateReason.details.movement.id).toBe(2);

      // checks for balance inconsistencies
      const balanceReason = result.reasons.find(reason => reason.type === 'missing');
      expect(balanceReason).toBeDefined();
      expect(balanceReason.details.expectedBalance).toBe(100); // expected balance (without the duplicate)
      expect(balanceReason.details.calculatedBalance).toBe(50); // incorrect balance
    });

  });

});
