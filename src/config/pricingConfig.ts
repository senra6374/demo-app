/**
 * Configurable pricing and booking rules.
 * Kept separate from UI so backend-driven pricing policies can replace these cleanly.
 */
export const pricingConfig = {
  BUNDLE_MIN_TESTS: 3,
  BUNDLE_MIN_SUBTOTAL: 2000,
  BUNDLE_DISCOUNT_PERCENT: 10,
  HOME_COLLECTION_FEE: 150,
  HOME_COLLECTION_FREE_THRESHOLD: 1000,
  SLOT_CAPACITY_PER_MODE: 2,
  BOOKING_HORIZON_DAYS: 7,
} as const;
