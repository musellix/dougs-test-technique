import { Injectable } from '@nestjs/common';
import { MovementDto } from './dto/movement.dto';
import { BalanceDto } from './dto/balance.dto';

interface ValidationResult {
    isValid: boolean;
    reasons?: Array<{
        type: 'duplicate' | 'missing';
        details: any;
    }>;
}

@Injectable()
export class MovementsService {

    /**
     * Validates the consistency of banking transactions and balances.
     * @param data Data to be validated (transactions + balances).
     * @returns An object indicating whether validation was successful and the reasons for failure, if applicable.
     */
    validateMovements(data: { movements: MovementDto[]; balances: BalanceDto[] }): ValidationResult {
        const { movements, balances } = data;
        const reasons: ValidationResult['reasons'] = [];

        // duplicate detection
        const duplicateReasons = this.findDuplicatedMovements(movements);
        if (duplicateReasons) {
            reasons.push(...duplicateReasons);
        }

        // filters duplicates for balance calculation
        const uniqueMovements = this.filterDuplicatedMovements(movements);

        // balance validation
        const balanceReasons = this.validateBalances(uniqueMovements, balances);
        if (balanceReasons) {
            reasons.push(...balanceReasons);
        }

        return {
            isValid: reasons.length === 0,
            reasons: reasons.length > 0 ? reasons : undefined,
        };
    }

    /**
     * Finds duplicate movements in the list
     * @param movements List of movements to check
     * @returns List of duplicate movements
     */
    private findDuplicatedMovements(movements: MovementDto[]): ValidationResult['reasons'] {
        const duplicatedMovements = [];
        const seenMovements = new Map<string, number>();

        movements.forEach((movement) => {
            const key = `${movement.date}_${movement.label}_${movement.amount}`;

            if (seenMovements.has(key)) {
                duplicatedMovements.push({
                    type: 'duplicate',
                    details: {
                        movement,
                        duplicateOf: seenMovements.get(key),
                    },
                });
            } else {
                seenMovements.set(key, movement.id);
            }
        });

        return duplicatedMovements.length > 0 ? duplicatedMovements : undefined;
    }

    /**
     * Filters duplicate movements, keeping only the first occurrence.
     * @param movements List of movements to filter.
     * @returns List of unique movements, in order of appearance.
     */
    private filterDuplicatedMovements(movements: MovementDto[]): MovementDto[] {
        const seenMovements = new Map<string, MovementDto>();
        const uniqueMovements: MovementDto[] = [];

        movements.forEach((movement) => {
            const key = `${movement.date}_${movement.label}_${movement.amount}`;
            if (!seenMovements.has(key)) {
            seenMovements.set(key, movement);
            uniqueMovements.push(movement);
            }
        });

        return uniqueMovements;
    }

    /**
     * Checks that balances match transactions
     * @param transactions List of transactions
     * @param balances List of balances
     * @returns List of balance errors
     */
    private validateBalances(movements: MovementDto[], balances: BalanceDto[]): ValidationResult['reasons'] {
        const reasons = [];
        const sortedMovements: MovementDto[] = [...movements].sort((a, b) => a.date.getTime() - b.date.getTime());
        const sortedBalances: BalanceDto[] = [...balances].sort((a, b) => a.date.getTime() - b.date.getTime());

        let currentBalance: number = 0;
        let movementIndex: number = 0;

        for (const balance of sortedBalances) {
            // calculates the cumulative balance up to the balance date
            while (movementIndex < sortedMovements.length && sortedMovements[movementIndex].date <= balance.date) {
                currentBalance += sortedMovements[movementIndex].amount;
                movementIndex++;
            }

            // compare with the expected balance
            if (currentBalance !== balance.balance) {
                reasons.push({
                    type: 'missing' as const,
                    details: {
                        date: balance.date,
                        expectedBalance: balance.balance,
                        calculatedBalance: currentBalance,
                        missingAmount: balance.balance - currentBalance,
                    },
                });
            }
        }

        return reasons.length > 0 ? reasons : undefined;
    }

}
