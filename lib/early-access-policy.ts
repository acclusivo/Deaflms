// Calendar-month launch offer agreed on 1 December 2026 (Africa/Lagos).
export const FREE_ACCESS_START = '2026-11-30T23:00:00.000Z';
export const FREE_ACCESS_END = '2026-12-31T23:00:00.000Z';
export function isFreeLaunchActive(now: Date = new Date()): boolean {
 return now.getTime() >= Date.parse(FREE_ACCESS_START) && now.getTime() < Date.parse(FREE_ACCESS_END);
}
export function isPaymentCollectionOpen(now: Date = new Date()): boolean {
 return !isFreeLaunchActive(now) && process.env.NEXT_PUBLIC_EARLY_ACCESS_PAYMENTS_ENABLED === 'true';
}
