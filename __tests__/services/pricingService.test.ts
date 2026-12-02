import { SEED_TESTS } from '@/data/mock/tests';
import { buildCartSummary, calculatePricingBreakdown } from '@/services/pricingService';

describe('pricingService', () => {
  const cbc = SEED_TESTS.find((t) => t.id === 'test_cbc')!; // 380
  const esr = SEED_TESTS.find((t) => t.id === 'test_esr')!; // 220
  const lipid = SEED_TESTS.find((t) => t.id === 'test_lipid')!; // 620
  const vitD = SEED_TESTS.find((t) => t.id === 'test_vit_d')!; // 1150

  it('applies home collection fee when subtotal is below threshold', () => {
    const breakdown = calculatePricingBreakdown([cbc, esr], 'HOME_COLLECTION');
    expect(breakdown.subtotal).toBe(600);
    expect(breakdown.discountAmount).toBe(0);
    expect(breakdown.homeCollectionFee).toBe(150);
    expect(breakdown.totalAmount).toBe(750);
  });

  it('waives home collection fee when subtotal meets threshold', () => {
    const breakdown = calculatePricingBreakdown([vitD], 'HOME_COLLECTION');
    expect(breakdown.subtotal).toBe(1150);
    expect(breakdown.homeCollectionFee).toBe(0);
    expect(breakdown.totalAmount).toBe(1150);
  });

  it('applies 10% bundle discount when 3 or more tests are selected', () => {
    const summary = buildCartSummary([cbc, esr, lipid]); // 1220
    expect(summary.itemCount).toBe(3);
    expect(summary.requiresFasting).toBe(true);
    expect(summary.pricingCentreVisit.subtotal).toBe(1220);
    expect(summary.pricingCentreVisit.discountAmount).toBe(122);
    expect(summary.pricingCentreVisit.totalAmount).toBe(1098);
  });
});
