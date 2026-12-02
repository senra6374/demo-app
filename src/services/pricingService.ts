import { pricingConfig } from '@/config/pricingConfig';
import { CollectionMethod } from '@/models/appointment';
import { CartSummary, PricingBreakdown } from '@/models/cart';
import { DiagnosticTest } from '@/models/test';

export function calculatePricingBreakdown(
  tests: DiagnosticTest[],
  collectionMethod: CollectionMethod
): PricingBreakdown {
  const subtotal = tests.reduce((sum, test) => sum + test.price, 0);

  const qualifiesForBundle =
    tests.length >= pricingConfig.BUNDLE_MIN_TESTS ||
    subtotal >= pricingConfig.BUNDLE_MIN_SUBTOTAL;

  const discountAmount = qualifiesForBundle
    ? Math.round((subtotal * pricingConfig.BUNDLE_DISCOUNT_PERCENT) / 100)
    : 0;

  const discountLabel = qualifiesForBundle
    ? `${pricingConfig.BUNDLE_DISCOUNT_PERCENT}% Health Bundle Discount (${
        tests.length >= pricingConfig.BUNDLE_MIN_TESTS
          ? `${pricingConfig.BUNDLE_MIN_TESTS}+ Tests`
          : `Orders ≥ ₹${pricingConfig.BUNDLE_MIN_SUBTOTAL}`
      })`
    : undefined;

  const discountedSubtotal = Math.max(0, subtotal - discountAmount);

  const homeCollectionFee =
    collectionMethod === 'HOME_COLLECTION' &&
    subtotal > 0 &&
    subtotal < pricingConfig.HOME_COLLECTION_FREE_THRESHOLD
      ? pricingConfig.HOME_COLLECTION_FEE
      : 0;

  const totalAmount = discountedSubtotal + homeCollectionFee;

  return {
    subtotal,
    discountAmount,
    discountLabel,
    homeCollectionFee,
    totalAmount,
  };
}

export function buildCartSummary(tests: DiagnosticTest[]): CartSummary {
  const requiresFasting = tests.some((t) => t.fastingRequired);
  const maxFastingHours = tests.reduce(
    (max, t) => Math.max(max, t.fastingHours ?? 0),
    0
  );

  return {
    items: tests,
    itemCount: tests.length,
    requiresFasting,
    maxFastingHours,
    pricingCentreVisit: calculatePricingBreakdown(tests, 'CENTRE_VISIT'),
    pricingHomeCollection: calculatePricingBreakdown(tests, 'HOME_COLLECTION'),
  };
}
