import { describe, expect, it } from 'vitest';
import { debtBalance } from './debts';

describe('debt notebook balances', () => {
  it('subtracts actual payments from debt in so‘m', () => {
    expect(debtBalance({ amount: 100000, paid: 30000, written_off: 0 })).toBe(70000);
  });
  it('closes written-off debt without treating it as a payment', () => {
    const debt = { amount: 100000, paid: 30000, written_off: 70000 };
    expect(debtBalance(debt)).toBe(0);
    expect(debt.paid).toBe(30000);
  });
  it('never shows a negative balance after a sale refund', () => {
    expect(debtBalance({ amount: 30000, paid: 30000, written_off: 70000 })).toBe(0);
  });
});