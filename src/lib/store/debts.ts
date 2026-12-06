export function debtBalance(debt: { amount: number; paid: number; written_off: number }) {
  return Math.max(0, Math.round((debt.amount - debt.paid - debt.written_off) * 100) / 100);
}