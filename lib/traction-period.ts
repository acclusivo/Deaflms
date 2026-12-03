export type TractionPeriod = 'day' | 'week' | 'month';

export function tractionPeriodRange(period: TractionPeriod, today: string) {
  const start = new Date(today + 'T12:00:00Z');
  if (period === 'week') start.setUTCDate(start.getUTCDate() - (start.getUTCDay() + 6) % 7);
  if (period === 'month') start.setUTCDate(1);
  return { from: start.toISOString().slice(0, 10), to: today };
}
